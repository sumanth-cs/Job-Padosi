import Stripe from 'stripe';
import { config } from '../config/env.js';
import Payment from '../models/payment.model.js';
import User from '../models/user.model.js';
import Job from '../models/job.model.js';
import PaymentConfig from '../models/paymentConfig.model.js';
import { body, validationResult } from 'express-validator';

const stripe = new Stripe(config.stripeSecretKey);

export const validateCheckout = [
  body('type')
    .isIn(['subscription', 'featured_job', 'profile_promotion'])
    .withMessage('Invalid payment type'),
  body('amount')
    .isNumeric()
    .withMessage('Amount must be a number')
    .custom((value) => value > 0)
    .withMessage('Amount must be positive'),
  body('jobId')
    .optional()
    .isMongoId()
    .withMessage('Invalid job ID'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }
    next();
  },
];

export const createCheckoutSession = async (req, res) => {
  try {
    const { type, amount, jobId } = req.body;
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Fetch payment configuration
    const paymentConfig = await PaymentConfig.findOne();
    if (!paymentConfig) {
      return res.status(500).json({ message: 'Payment configuration not found' });
    }

    // Validate amount against configured prices
    let paymentDetails;
    if (type === 'subscription') {
      const plan = paymentConfig.subscriptionPlans.find((p) => p.amount === amount);
      if (!plan) {
        return res.status(400).json({ message: 'Invalid subscription plan amount' });
      }
      paymentDetails = {
        price: amount * 100, // Convert to cents
        description: plan.name,
      };
    } else if (type === 'featured_job') {
      if (!jobId) {
        return res.status(400).json({ message: 'Job ID is required for featured job payment' });
      }
      const job = await Job.findById(jobId);
      if (!job || job.companyId.toString() !== userId) {
        return res.status(403).json({ message: 'Invalid or unauthorized job' });
      }
      if (paymentConfig.featuredJobPrice.amount !== amount) {
        return res.status(400).json({ message: 'Invalid featured job amount' });
      }
      paymentDetails = {
        price: amount * 100,
        description: 'Featured Job Posting',
      };
    } else if (type === 'profile_promotion') {
      if (user.role !== 'jobseeker') {
        return res.status(403).json({ message: 'Only jobseekers can promote profiles' });
      }
      if (paymentConfig.profilePromotionPrice.amount !== amount) {
        return res.status(400).json({ message: 'Invalid profile promotion amount' });
      }
      paymentDetails = {
        price: amount * 100,
        description: 'Profile Promotion',
      };
    } else {
      return res.status(400).json({ message: 'Invalid payment type' });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: paymentConfig.currency || 'usd',
            product_data: {
              name: paymentDetails.description,
            },
            unit_amount: paymentDetails.price,
          },
          quantity: 1,
        },
      ],
      mode: type === 'subscription' ? 'subscription' : 'payment',
      success_url: `${config.frontendUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${config.frontendUrl}/payment/cancel`,
      client_reference_id: userId,
      metadata: { type, jobId: jobId || undefined },
    });

    const payment = new Payment({
      userId,
      amount,
      currency: paymentConfig.currency || 'usd',
      status: 'pending',
      stripeId: session.id,
      type,
      jobId: jobId || undefined,
    });
    await payment.save();

    res.json({ sessionId: session.id });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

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

        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30); // Set expiration to 30 days from now

        if (session.metadata.type === 'subscription') {
          await User.findByIdAndUpdate(session.client_reference_id, {
            isPremium: true,
            premiumExpiresAt: expiresAt,
          });
        } else if (session.metadata.type === 'featured_job' && session.metadata.jobId) {
          await Job.findByIdAndUpdate(session.metadata.jobId, {
            isFeatured: true,
            featuredExpiresAt: expiresAt,
          });
        } else if (session.metadata.type === 'profile_promotion') {
          await User.findByIdAndUpdate(session.client_reference_id, {
            isPremium: true,
            premiumExpiresAt: expiresAt,
          });
        }
      }
    }
    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ message: 'Webhook processing failed', error: error.message });
  }
};

export const getPayments = async (req, res) => {
  try {
    const userId = req.user.id;
    const payments = await Payment.find({ userId }).sort({ createdAt: -1 });
    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getPaymentConfig = async (req, res) => {
  try {
    const paymentConfig = await PaymentConfig.findOne();
    if (!paymentConfig) {
      return res.status(404).json({ message: 'Payment configuration not found' });
    }
    res.json({ paymentConfig });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updatePaymentConfig = async (req, res) => {
  try {
    const { stripeAccountId, subscriptionPlans, featuredJobPrice, profilePromotionPrice, currency } = req.body;
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can update payment configuration' });
    }

    const paymentConfig = await PaymentConfig.findOneAndUpdate(
      {},
      {
        stripeAccountId,
        subscriptionPlans,
        featuredJobPrice,
        profilePromotionPrice,
        currency,
      },
      { upsert: true, new: true }
    );

    res.json({ paymentConfig });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};