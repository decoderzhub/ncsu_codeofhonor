import { sha1 } from 'js-sha1';

/**
 * Check if a password has been found in data breaches using the Have I Been Pwned API
 * Uses k-anonymity method - only sends first 5 characters of SHA-1 hash
 * @param password The password to check
 * @returns Promise<boolean> - true if password is pwned, false if safe
 */
export async function isPasswordPwned(password: string): Promise<boolean> {
  try {
    // Don't check empty passwords
    if (!password || password.trim().length === 0) {
      return false;
    }

    // Generate SHA-1 hash of the password
    const hash = sha1(password).toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    // Query HIBP API with only the first 5 characters of the hash
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      method: 'GET',
      headers: {
        'User-Agent': 'CodeOfHonor.ai-PasswordChecker'
      }
    });

    if (!response.ok) {
      // If API is down, don't block the user but log the error
      console.warn('HIBP API request failed:', response.status);
      return false;
    }

    const data = await response.text();
    
    // Check if our password's hash suffix appears in the results
    return data.includes(suffix);
  } catch (error) {
    // If there's any error (network, etc.), don't block the user
    console.warn('Error checking password against HIBP:', error);
    return false;
  }
}

/**
 * Get the number of times a password has been seen in breaches
 * @param password The password to check
 * @returns Promise<number> - number of times seen in breaches, 0 if safe
 */
export async function getPasswordBreachCount(password: string): Promise<number> {
  try {
    if (!password || password.trim().length === 0) {
      return 0;
    }

    const hash = sha1(password).toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      method: 'GET',
      headers: {
        'User-Agent': 'CodeOfHonor.ai-PasswordChecker'
      }
    });

    if (!response.ok) {
      console.warn('HIBP API request failed:', response.status);
      return 0;
    }

    const data = await response.text();
    const lines = data.split('\n');
    
    for (const line of lines) {
      const [hashSuffix, count] = line.split(':');
      if (hashSuffix === suffix) {
        return parseInt(count, 10) || 0;
      }
    }
    
    return 0;
  } catch (error) {
    console.warn('Error checking password breach count:', error);
    return 0;
  }
}