/**
 * @fileoverview Hedera client initialization.
 * This module configures and exports a Hedera testnet client instance
 * using credentials from environment variables.
 */

import { Client, AccountId, PrivateKey } from '@hashgraph/sdk';
import 'dotenv/config';

const operatorId = process.env.HEDERA_OPERATOR_ID;
const operatorPrivateKey = process.env.HEDERA_OPERATOR_PRIVATE_KEY;

if (!operatorId || !operatorPrivateKey) {
  throw new Error(
    'HEDERA_OPERATOR_ID and HEDERA_OPERATOR_PRIVATE_KEY must be set in your .env file.'
  );
}

// Configure the client for Hedera Testnet
const client = Client.forTestnet();
client.setOperator(AccountId.fromString(operatorId), PrivateKey.fromString(operatorPrivateKey));

export { client, operatorId, operatorPrivateKey };

/**
 * Example usage of the client (for demonstration):
 *
 * async function getAccountBalance() {
 *   try {
 *     const balance = await new AccountBalanceQuery()
 *       .setAccountId(operatorId)
 *       .execute(client);
 *     console.log(`Account balance: ${balance.hbars.toString()}`);
 *   } catch (error) {
 *     console.error("Error fetching account balance:", error);
 *   }
 * }
 */
