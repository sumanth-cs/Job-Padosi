let cachedWhatsAppConfig = null;

export const fetchWhatsAppConfig = async () => {
  try {
    const response = await fetch('/api/social-media');
    const data = await response.json();
    if (data.success) {
      cachedWhatsAppConfig = data.data;
      return cachedWhatsAppConfig;
    }
  } catch (error) {
    console.error('Error fetching WhatsApp config:', error);
  }
  return null;
};

export const getWhatsAppConfig = () => {
  return cachedWhatsAppConfig;
};

export const redirectToWhatsApp = async (message = 'Hello, I would like to get more information') => {
  let config = getWhatsAppConfig();
  
  if (!config) {
    config = await fetchWhatsAppConfig();
  }

  const phoneNumber = config?.whatsappNumber || '1234567890'; // Fallback number
  const defaultMessage = config?.whatsappMessage || 'Hello, I would like to get more information';
  const finalMessage = message === 'Hello, I would like to get more information' ? defaultMessage : message;
  
  const encodedMessage = encodeURIComponent(finalMessage);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
};

export const redirectToWhatsAppForInternship = async (internshipTitle = '') => {
  let config = getWhatsAppConfig();
  
  if (!config) {
    config = await fetchWhatsAppConfig();
  }

  const defaultMessage = config?.whatsappMessage || 'Hello, I am interested in internship opportunities. Can you provide more information?';
  const message = internshipTitle 
    ? `Hello, I'm interested in applying for the ${internshipTitle} internship. Can you provide more details?`
    : defaultMessage;
  
  await redirectToWhatsApp(message);
};