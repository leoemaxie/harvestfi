/**
 * @fileoverview Firestore integration for metadata storage.
 * This module provides functions to interact with Firestore for mirroring
 * non-sensitive blockchain metadata, such as token details and transaction records.
 */

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import { app } from './firebase';

const db = getFirestore(app);

export type UserProfile = {
  role: 'investor' | 'farmer' | 'admin';
  fullName: string;
  country: string;
  region: string;
  phone?: string;
  hederaAccountId: string;
  hederaPrivateKey: string; // Should be encrypted
  createdAt: string;
}

/**
 * Creates or updates a user profile in Firestore.
 * @param userId The Firebase Auth user ID.
 * @param data The user profile data to store.
 * @returns A promise that resolves when the profile is written.
 */
export async function createUserProfile(userId: string, data: Record<string, any>) {
  try {
    await setDoc(doc(db, 'users', userId), data, { merge: true });
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw new Error('Failed to create user profile.');
  }
}

/**
 * Fetches a user profile from Firestore.
 * @param userId The Firebase Auth user ID.
 * @returns A promise that resolves with the user's profile data, or null if not found.
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() as UserProfile : null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw new Error('Failed to fetch user profile.');
  }
}


/**
 * Stores harvest token metadata in Firestore.
 * @param tokenId The Hedera token ID.
 * @param metadata The token metadata.
 * @returns A promise that resolves when the data is written.
 *
 * Example usage:
 * await storeTokenMetadata('0.0.12345', {
 *   farmerId: 'user123',
 *   cropType: 'Wheat',
 *   yieldEstimate: 5000,
 *   fundingGoal: 10000,
 *   harvestSeason: 'Q3 2024'
 * });
 */
export async function storeTokenMetadata(
  tokenId: string,
  metadata: Record<string, any>
) {
  try {
    await setDoc(doc(db, 'harvestTokens', tokenId), metadata);
  } catch (error) {
    console.error('Error storing token metadata in Firestore:', error);
    throw new Error('Failed to store token metadata.');
  }
}

/**
 * Records a transaction in Firestore.
 * @param transactionData The data for the transaction.
 * @returns A promise that resolves with the new document reference.
 *
 * Example usage:
 * await recordTransaction({
 *   userId: 'user456',
 *   type: 'PURCHASE',
 *   tokenId: '0.0.12345',
 *   amount: 100,
 *   transactionHash: 'hedera_tx_hash_abc...',
 *   timestamp: new Date(),
 * });
 */
export async function recordTransaction(
  transactionData: Record<string, any>
) {
  try {
    // Using transactionHash as doc ID for idempotency
    const docRef = doc(db, 'transactions', transactionData.transactionHash);
    await setDoc(docRef, transactionData);
    return docRef;
  } catch (error) {
    console.error('Error recording transaction in Firestore:', error);
    throw new Error('Failed to record transaction.');
  }
}

/**
 * Fetches the transaction history for a given user.
 * @param userId The ID of the user.
 * @returns A promise that resolves with an array of transaction documents.
 *
 * Example usage:
 * const history = await getTransactionHistory('user456');
 * console.log(history);
 */
export async function getTransactionHistory(userId: string) {
  try {
    const q = query(collection(db, 'transactions'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    const transactions: any[] = [];
    querySnapshot.forEach((doc) => {
      transactions.push({ id: doc.id, ...doc.data() });
    });
    return transactions;
  } catch (error) {
    console.error('Error fetching transaction history from Firestore:', error);
    throw new Error('Failed to fetch transaction history.');
  }
}

/**
 * Sets the verification status for a farmer in Firestore.
 * @param farmerId The ID of the farmer to verify.
 * @param isVerified The verification status.
 * @returns A promise that resolves when the farmer's status is updated.
 *
 * Example usage:
 * await setFarmerVerification('user123', true);
 */
export async function setFarmerVerification(
  farmerId: string,
  isVerified: boolean
) {
  const farmerRef = doc(db, 'users', farmerId);
  try {
    await updateDoc(farmerRef, {
      isVerified: isVerified,
      verifiedAt: new Date(),
    });
  } catch (error) {
    console.error('Error setting farmer verification status:', error);
    if ((error as any).code === 'not-found') {
        await setDoc(farmerRef, { isVerified: isVerified, verifiedAt: new Date() }, { merge: true });
        return;
    }
    throw new Error('Failed to update farmer verification status.');
  }
}
