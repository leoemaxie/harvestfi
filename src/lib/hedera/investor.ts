/**
 * @fileoverview Functions for investor actions on Hedera.
 * This includes purchasing and redeeming harvest tokens.
 */

import {
  TransferTransaction,
  Hbar,
  AccountId,
  TokenId,
  PrivateKey,
} from '@hashgraph/sdk';
import { client, operatorId, operatorPrivateKey } from './client';
import { recordTransaction } from '../firestore';
import { associateTokenWithInvestor } from './token';

/**
 * Handles the purchase of harvest tokens by an investor.
 * This function transfers HBAR from the investor to the farmer (operator)
 * and then transfers the corresponding harvest tokens to the investor.
 *
 * @param investorId The HarvestFi investor user ID.
 * @param investorAccountId The investor's Hedera account ID.
 * @param investorPrivateKey The investor's Hedera private key.
 * @param tokenId The ID of the harvest token being purchased.
 * @param amount The number of tokens to purchase.
 * @param hbarAmount The equivalent amount in HBAR for the payment.
 * @returns A promise that resolves with the transaction hash.
 *
 * Example usage:
 * const txHash = await purchaseHarvestTokens(
 *   'user456',
 *   '0.0.54321',
 *   'investor_private_key_string',
 *   '0.0.12345',
 *   100,
 *   50
 * );
 * console.log(`Purchase transaction hash: ${txHash}`);
 */
export async function purchaseHarvestTokens(
  investorId: string,
  investorAccountId: string,
  investorPrivateKey: string,
  tokenId: string,
  amount: number,
  hbarAmount: number
): Promise<string> {
  const investorHederaId = AccountId.fromString(investorAccountId);

  try {
    // 1. Ensure token is associated with the investor's account
    await associateTokenWithInvestor(tokenId, investorAccountId, investorPrivateKey);

    // 2. Transfer HBAR from investor to project treasury (operator)
    const paymentTransaction = await new TransferTransaction()
      .addHbarTransfer(investorHederaId, new Hbar(-hbarAmount))
      .addHbarTransfer(operatorId!, new Hbar(hbarAmount))
      .freezeWith(client);
    
    // Sign with investor's key
    const signedPaymentTx = await paymentTransaction.sign(
      PrivateKey.fromStringECDSA(investorPrivateKey)
    );
    const paymentTxResponse = await signedPaymentTx.execute(client);
    await paymentTxResponse.getReceipt(client);

    // 3. Transfer Harvest Tokens from treasury to investor
    const tokenTransferTransaction = await new TransferTransaction()
      .addTokenTransfer(TokenId.fromString(tokenId), operatorId!, -(amount * 100)) // Adjust for decimals
      .addTokenTransfer(TokenId.fromString(tokenId), investorHederaId, amount * 100) // Adjust for decimals
      .freezeWith(client);

    // Sign with treasury's key (operator)
    const signedTokenTransferTx = await tokenTransferTransaction.sign(
        PrivateKey.fromStringECDSA(operatorPrivateKey!)
    );
    const tokenTransferResponse = await signedTokenTransferTx.execute(client);
    const receipt = await tokenTransferResponse.getReceipt(client);

    const transactionHash = tokenTransferResponse.transactionId.toString();

    // 4. Record transaction in Firestore
    await recordTransaction({
      userId: investorId,
      type: 'PURCHASE',
      tokenId,
      amount,
      hbarAmount,
      transactionHash,
      timestamp: new Date().toISOString(),
    });

    return transactionHash;
  } catch (error) {
    console.error('Error purchasing harvest tokens:', error);
    throw new Error('Failed to complete token purchase.');
  }
}

/**
 * Redeems harvest tokens for a simulated cash payout or produce claim.
 * This is a simulated action that logs the event in Firestore.
 * In a real-world scenario, this would trigger off-chain asset delivery.
 *
 * @param investorId The HarvestFi investor user ID.
 * @param tokenId The ID of the token being redeemed.
 * @param amount The number of tokens to redeem.
 * @param redemptionType The type of redemption ('CASH' or 'PRODUCE').
 * @returns A promise that resolves when the redemption is recorded.
 *
 * Example usage:
 * await redeemHarvestTokens('user456', '0.0.12345', 100, 'CASH');
 */
export async function redeemHarvestTokens(
  investorId: string,
  tokenId: string,
  amount: number,
  redemptionType: 'CASH' | 'PRODUCE'
): Promise<string> {
    const pseudoTxHash = `simulated-redemption-${investorId}-${tokenId}-${Date.now()}`;
  try {
    // This is a simulated redemption. We just record it in Firestore.
    // In a full implementation, tokens would be transferred back to the farmer/treasury and burned.
    await recordTransaction({
      userId: investorId,
      type: 'REDEMPTION',
      redemptionType,
      tokenId,
      amount,
      transactionHash: pseudoTxHash,
      timestamp: new Date().toISOString(),
      status: 'COMPLETED',
    });
    console.log(`Redemption for ${amount} tokens of type ${redemptionType} recorded.`);

    // Here you could add logic to update a user's cash balance in Firestore,
    // or trigger a notification for a produce claim.
    return pseudoTxHash;

  } catch (error) {
    console.error('Error redeeming harvest tokens:', error);
    throw new Error('Failed to record token redemption.');
  }
}
