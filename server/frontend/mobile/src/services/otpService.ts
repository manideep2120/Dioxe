// MOCK MODE: No backend calls
// import { API_BASE_URL } from '../utils/config';

// Interface for OTP send result
interface OtpResult {
  success: boolean;
  message?: string;
  token?: string;
  error?: string;
}

// Interface for OTP verification result
interface VerifyResult {
  success: boolean;
  message?: string;
  token?: string;
  user?: any;
  error?: string;
}

const otpService = {
  // Send OTP to a phone number
  sendOTP: async (phoneNumber: string): Promise<OtpResult> => {
    try {
      console.log('Sending OTP to:', phoneNumber);

      // Validate phone number format (basic check)
      if (!phoneNumber || phoneNumber.length < 10) {
        return { success: false, message: 'Invalid phone number' };
      }

      // Mock network delay
      await new Promise(resolve => setTimeout(resolve, 800));

      return {
        success: true,
        message: 'OTP sent successfully'
      };
    } catch (error) {
      console.error('Send OTP error:', error);
      return { success: false, message: 'Failed to send OTP' };
    }
  },

  // Verify the OTP code
  verifyOTP: async (phoneNumber: string, code: string, userRole: string = 'employee'): Promise<VerifyResult> => {
    try {
      console.log('Verifying OTP:', code, 'for', phoneNumber);

      // Mock network delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock verification logic - accept '123456' or any code for now
      if (code === '123456' || code.length === 6) {
        return {
          success: true,
          message: 'OTP verified successfully',
          token: 'mock-otp-token-' + Date.now(),
          user: {
            id: 'mock-user-phone',
            phone: phoneNumber,
            role: userRole
          }
        };
      }

      return { success: false, message: 'Invalid OTP code' };

    } catch (error) {
      console.error('Verify OTP error:', error);
      return { success: false, message: 'Verification failed' };
    }
  },

  // Resend OTP
  resendOTP: async (phoneNumber: string): Promise<OtpResult> => {
    try {
      console.log('Resending OTP to:', phoneNumber);
      await new Promise(resolve => setTimeout(resolve, 800));
      return { success: true, message: 'OTP resent successfully' };
    } catch (error) {
      console.error('Resend OTP error:', error);
      return { success: false, message: 'Failed to resend OTP' };
    }
  },

  // Helper to validate phone number format locally
  validatePhoneNumber: (phone: string): { isValid: boolean; error?: string } => {
    // Remove all non-numeric characters
    const cleanPhone = phone.replace(/\D/g, '');

    // Check length (Indian numbers are 10 digits)
    if (cleanPhone.length !== 10) {
      return { isValid: false, error: 'Phone number must be 10 digits' };
    }

    // Check valid start digits (6-9 for India)
    if (!/^[6-9]/.test(cleanPhone)) {
      return { isValid: false, error: 'Invalid phone number' };
    }

    return { isValid: true };
  }
};

export default otpService;
