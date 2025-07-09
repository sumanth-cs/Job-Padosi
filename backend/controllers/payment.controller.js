import Stripe from 'stripe';
import { config } from '../config/env.js';
import Payment from '../models/payment.model.js';
import User from '../models/user.model.js';
import { body, validationResult } from 'express-validator';

// Initialize Stripe with secret key
const stripe = new Stripe(config.stripeSecretKey);

// Validation middleware for checkout session
export const validateCheckout = [
  body('type')
    .isIn(['subscription', 'featured_job'])
    .withMessage('Invalid payment type'),
    body('amount')
    .isNumeric()
    .withMessage('Amount must be a number')
    .custom((value) => value > 0)
    .withMessage('Amount must be positive'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

// Create a Stripe checkout session
export const createCheckoutSession = async (req, res) => {
  try {
    const { type, amount } = req.body;
    const userId = req.user.id;

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Define payment details based on type
    const paymentDetails = {
      subscription: {
        price: amount * 100, // Convert to cents
        description: 'Job Padosi Subscription',
      },
      featured_job: {
        price: amount * 100, // Convert to cents
        description: 'Featured Job Posting',
      },
    }[type];

    if (!paymentDetails) {
      return res.status(400).json({ message: 'Invalid payment type' });
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: paymentDetails.description,
            },
            unit_amount: paymentDetails.price,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${config.frontendUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${config.frontendUrl}/payment/cancel`,
      client_reference_id: userId,
      metadata: { type },
    });

    // Save payment record
    const payment = new Payment({
      userId,
      amount,
      currency: 'usd',
      status: 'pending',
      stripeId: session.id,
      type,
    });
    await payment.save();

    res.json({ sessionId: session.id });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Handle Stripe webhook events
export const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, config.stripeWebhookSecret);
  } catch (error) {
    return res.status(400).json({ message: 'Webhook signature verification failed', error: error.message });
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const payment = await Payment.findOne({ stripeId: session.id });

      if (payment) {
        payment.status = 'completed';
        await payment.save();

        // Update user subscription status (if applicable)
        if (session.metadata.type === 'subscription') {
          await User.findByIdAndUpdate(session.client_reference_id, { isSubscribed: true });
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ message: 'Webhook processing failed', error: error.message });
  }
};

// Get user's payment history
export const getPayments = async (req, res) => {
  try {
    const userId = req.user.id;

    const payments = await Payment.find({ userId }).sort({ createdAt: -1 });

    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};