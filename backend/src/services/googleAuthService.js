import { OAuth2Client } from 'google-auth-library';
import { config } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const googleClient = new OAuth2Client();

export async function verifyGoogleCredential(credential) {
  if (!config.googleClientId) {
    throw new HttpError(503, 'Google sign-in is not configured yet.');
  }

  if (typeof credential !== 'string' || credential.length < 20 || credential.length > 10000) {
    throw new HttpError(400, 'A valid Google credential is required.');
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: config.googleClientId,
    });
    const payload = ticket.getPayload();

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      throw new HttpError(401, 'Google did not provide a verified email address.');
    }

    return {
      googleSub: payload.sub,
      email: payload.email.trim().toLowerCase(),
      name: String(payload.name || payload.given_name || '').trim(),
      picture: typeof payload.picture === 'string' ? payload.picture : '',
    };
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(401, 'Google sign-in could not be verified. Please try again.');
  }
}
