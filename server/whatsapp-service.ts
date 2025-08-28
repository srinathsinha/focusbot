// Twilio WhatsApp service for sending messages
export class WhatsAppService {
  private accountSid: string;
  private authToken: string;
  private fromNumber: string;

  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID || '';
    this.authToken = process.env.TWILIO_AUTH_TOKEN || '';
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
  }

  async sendMessage(to: string, message: string): Promise<any> {
    // Check if Twilio credentials are configured
    if (!this.accountSid || !this.authToken) {
      throw new Error('Twilio credentials not configured');
    }

    try {
      const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${btoa(`${this.accountSid}:${this.authToken}`)}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          'From': this.fromNumber,
          'To': to.startsWith('whatsapp:') ? to : `whatsapp:${to}`,
          'Body': message
        })
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Twilio API error: ${error}`);
      }

      return response.json();
    } catch (error) {
      console.error('Error sending WhatsApp message via Twilio:', error);
      throw error;
    }
  }

  // Validate webhook request from Twilio
  validateWebhook(body: any): boolean {
    // Handle both direct webhook format and nested format
    if (body.From && body.To && body.Body !== undefined && body.MessageSid) {
      return true;
    }
    
    // Handle Twilio error notifications and other webhook types
    if (body.Payload && body.Level) {
      return false; // These are error notifications, not message webhooks
    }
    
    return false;
  }

  // Format phone number for WhatsApp
  formatPhoneNumber(number: string): string {
    if (number.startsWith('whatsapp:')) {
      return number;
    }
    return `whatsapp:${number}`;
  }
}