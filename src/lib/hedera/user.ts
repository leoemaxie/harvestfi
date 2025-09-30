/**
 * @fileoverview Functions for user and admin actions related to Hedera.
 * This includes admin verification of farmers and fetching transaction histories.
 */

import {
  AccountCreateTransaction,
  Hbar,
  PrivateKey,
} from '@hashgraph/sdk';
import { client } from './client';
import {
  setFarmerVerification,
  getTransactionHistory as getFirestoreHistory,
} from '../firestore';

/**
 * Creates a new Hedera account for a user.
 * @returns A promise that resolves with the new account ID and private key.
 */
export async function createHederaAccount(): Promise<{ accountId: string; privateKey: string }> {
  try {
    // Create new keys
    const newAccountPrivateKey = PrivateKey.generateED25519();
    const newAccountPublicKey = newAccountPrivateKey.publicKey;

    // Create a new account with 1,000 tinybar starting balance
    const newAccountTransactionResponse = await new AccountCreateTransaction()
      .setKeyWithoutAlias(newAccountPublicKey)
      .setInitialBalance(Hbar.fromTinybars(1000))
      .execute(client);

    // Get the new account ID
    const getReceipt = await newAccountTransactionResponse.getReceipt(client);
    const newAccountId = getReceipt.accountId;

    if (!newAccountId) {
      throw new Error('Account creation failed, no account ID was returned.');
    }

    return {
      accountId: newAccountId.toString(),
      privateKey: newAccountPrivateKey.toStringRaw(), // Use toStringRaw for the private key bytes
    };
  } catch (error) {
    console.error('Error creating Hedera account:', error);
    throw new Error('Failed to create a new Hedera account.');
  }
}


/**
 * Sets a farmer's verification status. This is an admin-only action.
 * The verification status is stored off-chain in Firestore.
 *
 * @param adminId The ID of the admin performing the action.
 * @param farmerId The ID of the farmer to verify.
 * @param isVerified The new verification status.
 * @returns A promise that resolves when the status is updated.
 *
 * Example usage:
 * await verifyFarmer('admin001', 'user123', true);
 */
export async function verifyFarmer(
  adminId: string,
  farmerId: string,
  isVerified: boolean
): Promise<void> {
  console.log(`Admin ${adminId} is setting verification for farmer ${farmerId} to ${isVerified}`);
  try {
    // In a real app, you would add checks to ensure `adminId` has permissions.
    await setFarmerVerification(farmerId, isVerified);
  } catch (error) {
    console.error('Error in verifyFarmer action:', error);
    throw new Error('Failed to set farmer verification status.');
  }
}

/**
 * Retrieves the combined on-chain and off-chain transaction history for a user.
 *
 * @param userId The ID of the user.
 * @returns A promise that resolves with an array of transaction records.
 *
 * Example usage:
 * const history = await getTransactionHistory('user456');
 * console.log(history);
 */
export async function getTransactionHistory(userId: string): Promise<any[]> {
  try {
    // Currently, this only fetches from Firestore, which mirrors on-chain activity.
    // This could be expanded to query the Hedera network directly via a mirror node
    // for more comprehensive on-chain data if needed.
    const history = await getFirestoreHistory(userId);
    return history;
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    throw new Error('Failed to get transaction history.');
  }
}
