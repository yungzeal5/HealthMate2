import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { openAuthSessionAsync } from 'expo-web-browser';
import { Account, Avatars, Client, Databases, ID, Messaging, OAuthProvider, Query, Storage, Functions } from "react-native-appwrite";

export {ID};
export const config = {
    platform: "com.yung.heathmate1",
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENPOINT || "https://fra.cloud.appwrite.io/v1", 
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID || "health-mate1",
    databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID,
    reviewsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_REVIEWS_COLLECTION_ID,
    bucketId: process.env.EXPO_PUBLIC_APPWRITE_BUCKET_ID,
    doctorcollectionId: process.env.EXPO_PUBLIC_APPWRITE_DOCTOR_COLLECTION_ID,
    appointmentcollectionId: process.env.EXPO_PUBLIC_APPWRITE_APPOINTMENT_COLLECTION_ID,
    usercollectionId: process.env.EXPO_PUBLIC_APPWRITE_USER_COLLECTION_ID,
    medicalRecordCollectionId: process.env.EXPO_PUBLIC_APPWRITE_MEDICAL_RECORD_COLLECTION,
    paymentIntentsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_PAYMENTINTENTS_COLLECTION_ID,
    transactionsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_TRANSACTIONS_COLLECTION_ID,
    receiptsBucketId: process.env.EXPO_PUBLIC_APPWRITE_BUCKET_ID,
    stripeSecretKey: process.env.EXPO_PUBLIC_APPWRITE_STRIPE_SECRET_KEY,
    notesCollectionId: process.env.EXPO_PUBLIC_APPWRITE_NOTES_COLLECTION_ID,
    functionsId: process.env.EXPO_PUBLIC_APPWRITE_FUNCTIONS_ID,
};


export const client = new Client();
client
    .setEndpoint(config.endpoint)
    .setProject(config.projectId);


export const account = new Account(client);
export const functions = new Functions(client);
export const avatar = new Avatars(client);
export const databases = new Databases(client);
export const messaging = new Messaging(client);
export const storage = new Storage(client);


type CreateUserAccountProps = {
    email: string;
    password: string;
    name: string;
};

type LoginUserAccountProps = {
    email: string;
    password: string;
};

export type PaymentIntentData = {
    amount: number;
    currency: string;
    userId: string;
    status: 'created' | 'succeeded' | 'failed';
    clientSecret?: string;
    paymentMethod?: 'card' | 'mobile_money' | 'paypal' | 'bank_transfer';
};

export type TransactionData = {
    userId: string;
    paymentIntentId: string;
    amount: number;
    currency: string;
    paymentMethod: string;
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    receiptUrl?: string;
};

export type MedicalRecordsData = {
    userId: string;
    fullName: string;
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    bloodGroup?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
    allergies: string;
    insuranceNumber:string;
    chronicConditions:string;
    pastIllness:string;
    pastMedication:string;
    currentMedication:string;
    bodyWeight:number;
    height:number;
    vaccinationRecords:string;
    familyMedicalHistory:string;

};


class AppwriteService {
 

    public constructor() {    
        
    }

    async createUserAccount({ email, password, name }: CreateUserAccountProps) {
        try {
            
            const userAccount = await account.create(
                ID.unique(),
                email,
                password,
                name
            );

            if (userAccount) {
                
                return await this.login({ email, password });
            } else {
                
                return null;
            }
        } catch (error: any) {
            console.error("Appwrite service :: createUserAccount() :: Error", error);
            throw new Error(error.message || "Failed to create account."); // Re-throw for UI to catch
        }
    }

  
    async login({ email, password }: LoginUserAccountProps) {
        try {
           
            const session = await account.createSession(email, password);
            return session;
        } catch (error: any) {
            console.error("Appwrite service :: login() :: Error", error);
            throw new Error(error.message || "Failed to login."); 
        }
    }


    async GoogleLogin() {
        try {
            const redirectUri = Linking.createURL('/'); // Your app's redirect URI
            
            // Create OAuth2 token for Google
            const response = await account.createOAuth2Token(
                OAuthProvider.Google,
                redirectUri
            );
            if (!response) throw new Error('Failed to create OAuth2 token');

            // Open browser for authentication
            const browserResult = await openAuthSessionAsync(
                response.toString(),
                redirectUri
            );

            if (browserResult.type !== 'success' || !browserResult.url) {
                throw new Error('Failed to open browser or authentication cancelled.');
            }

            // Parse the URL for secret and userId
            const url = new URL(browserResult.url);
            const secret = url.searchParams.get('secret')?.toString();
            const userId = url.searchParams.get('userId')?.toString();

            if (!secret || !userId) {
                throw new Error('Invalid authentication response: missing secret or userId.');
            }

            // Create session using the secret and userId
            const session = await account.createSession(userId, secret);
            if (!session) throw new Error('Failed to create session after OAuth.');      
            
            return true; // Indicate success
        } catch (error: any) {
            console.error("Appwrite service :: GoogleLogin() :: Error", error);
            throw new Error(error.message || "Google login failed."); // Re-throw for UI to catch
        }
    }

   
    async getCurrentUser() {
        try {
            const response = await account.get();
            if (response.$id) {
               
                const userAvatar = response.name ? avatar.getInitials(response.name) : 'https://placehold.co/40x40/E5E7EB/6B7280?text=U';
                return {
                    ...response,
                    avatar: userAvatar.toString(),
                };
            }
            return null;
        } catch (error: any) {
           
            if (error.code === 401 || (error.message && error.message.includes('missing scope'))) {
                return null; // User is not logged in or session is invalid
            }
            console.error('Appwrite service :: getCurrentUser() :: Error', error);
            throw error; 
        }
    }

    async logout() {
        try {
            await account.deleteSession('current'); // Delete the current active session
            router.replace("/(auth)/sign-in"); // Navigate to sign-in screen after logout
            return true;
        } catch (error: any) {
            console.error("Appwrite service :: logout() :: Error", error);
            throw new Error(error.message || "Failed to logout."); // Re-throw for UI to catch
        }
    }

     async createMedicalRecord(medicalRecordData: MedicalRecordsData, userId: string) {
        if (!config.medicalRecordCollectionId) {
            throw new Error("Medical Record Collection ID is not configured.");
        }
        try {
            const document = await databases.createDocument(
                config.databaseId!,
                config.medicalRecordCollectionId,
                ID.unique(),
                { ...medicalRecordData, userId } // Ensure userId is included and matches schema
            );
            return document;
        } catch (error: any) {
            console.error("Appwrite service :: createMedicalRecord() :: Error", error);
            throw new Error(error.message || "Failed to save medical record.");
        }
    }

     async getMedicalRecord(userId: string) {
        if (!config.medicalRecordCollectionId) {
            throw new Error("Medical Record Collection ID is not configured.");
        }
        try {
            const response = await databases.listDocuments(
                config.databaseId!,
                config.medicalRecordCollectionId,
                [Query.equal('userId', userId)] // Query by userId
            );
            
            return response.documents.length > 0 ? response.documents[0] : null;
        } catch (error: any) {
            console.error("Appwrite service :: getMedicalRecord() :: Error", error);
            // If the collection doesn't exist or permissions are wrong, it might throw 404/401
            if (error.code === 404 || error.code === 401) {
                return null; // Treat as not found or not accessible
            }
            throw new Error(error.message || "Failed to fetch medical record.");
        }
    }


     async updateMedicalRecord(documentId: string, medicalRecordData: MedicalRecordsData) {
        if (!config.medicalRecordCollectionId) {
            throw new Error("Medical Record Collection ID is not configured.");
        }
        try {
            const document = await databases.updateDocument(
                config.databaseId!,
                config.medicalRecordCollectionId,
                documentId,
                medicalRecordData
            );
            return document;
        } catch (error: any) {
            console.error("Appwrite service :: updateMedicalRecord() :: Error", error);
            throw new Error(error.message || "Failed to update medical record.");
        }
    }


    async createPaymentIntent(amount: number, currency: string): Promise<PaymentIntentData> {
        if (!config.paymentIntentsCollectionId) {
            throw new Error("Payment Intents Collection ID is not configured.");
        }

        try {
            // Get current user ID
            const user = await this.getCurrentUser();
            if (!user) throw new Error("User not authenticated");

            // Create in database first
            const document = await databases.createDocument(
                config.databaseId!,
                config.paymentIntentsCollectionId,
                ID.unique(),
                {
                    amount,
                    currency,
                    userId: user.$id,
                    status: 'created'
                }
            );

            // In a real app, you would call Stripe API here
            // For security, this should be done in a server-side function
            // But for demo purposes, we'll simulate it
            const clientSecret = `pi_${ID.unique()}_secret_${ID.unique()}`;

            // Update with client secret
            await databases.updateDocument(
                config.databaseId!,
                config.paymentIntentsCollectionId,
                document.$id,
                { clientSecret }
            );

            return {
                ...document,
                clientSecret
            };
        } catch (error: any) {
            console.error("Appwrite service :: createPaymentIntent() :: Error", error);
            throw new Error(error.message || "Failed to create payment intent.");
        }
    }

    /**
     * Confirm a payment
     */
    async confirmPayment(paymentIntentId: string, paymentMethod: string): Promise<TransactionData> {
        if (!config.paymentIntentsCollectionId || !config.transactionsCollectionId) {
            throw new Error("Payment collections are not configured.");
        }

        try {
            // Get current user
            const user = await this.getCurrentUser();
            if (!user) throw new Error("User not authenticated");

            // Get payment intent
            const paymentIntent = await databases.getDocument(
                config.databaseId!,
                config.paymentIntentsCollectionId,
                paymentIntentId
            );

            if (!paymentIntent) {
                throw new Error("Payment intent not found");
            }

            if (paymentIntent.userId !== user.$id) {
                throw new Error("Unauthorized access to payment intent");
            }

            // In a real app, you would confirm with Stripe API here
            // Simulate payment processing
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Create transaction record
            const transaction = await databases.createDocument(
                config.databaseId!,
                config.transactionsCollectionId,
                ID.unique(),
                {
                    userId: user.$id,
                    paymentIntentId: paymentIntent.$id,
                    amount: paymentIntent.amount,
                    currency: paymentIntent.currency,
                    paymentMethod,
                    status: 'completed'
                }
            );

            // Update payment intent status
            await databases.updateDocument(
                config.databaseId!,
                config.paymentIntentsCollectionId,
                paymentIntent.$id,
                { status: 'succeeded' }
            );

            // Ensure the returned object matches TransactionData type
            return {
                userId: transaction.userId,
                paymentIntentId: transaction.paymentIntentId,
                amount: transaction.amount,
                currency: transaction.currency,
                paymentMethod: transaction.paymentMethod,
                status: transaction.status,
                $id: transaction.$id,
                $createdAt: transaction.$createdAt,
                $updatedAt: transaction.$updatedAt,
            };
        } catch (error: any) {
            console.error("Appwrite service :: confirmPayment() :: Error", error);

            // Update payment intent as failed if it exists
            if (paymentIntentId) {
                try {
                    await databases.updateDocument(
                        config.databaseId!,
                        config.paymentIntentsCollectionId,
                        paymentIntentId,
                        { status: 'failed' }
                    );
                } catch (updateError) {
                    console.error("Failed to update payment intent status", updateError);
                }
            }

            throw new Error(error.message || "Payment confirmation failed.");
        }
    }

    /**
     * Get user transactions
     */
    async getUserTransactions(): Promise<TransactionData[]> {
        if (!config.transactionsCollectionId) {
            throw new Error("Transactions Collection ID is not configured.");
        }

        try {
            const user = await this.getCurrentUser();
            if (!user) throw new Error("User not authenticated");

            const response = await databases.listDocuments(
                config.databaseId!,
                config.transactionsCollectionId,
                [
                    Query.equal('userId', user.$id),
                    Query.orderDesc('$createdAt'),
                    Query.limit(20)
                ]
            );

            return response.documents as unknown as TransactionData[];
        } catch (error: any) {
            console.error("Appwrite service :: getUserTransactions() :: Error", error);
            throw new Error(error.message || "Failed to fetch transactions.");
        }
    }

    /**
     * Generate a receipt for a transaction
     */
    async generateReceipt(transactionId: string): Promise<string> {
        if (!config.transactionsCollectionId || !config.receiptsBucketId) {
            throw new Error("Receipt generation is not configured.");
        }

        try {
            // Get transaction
            const transaction = await databases.getDocument(
                config.databaseId!,
                config.transactionsCollectionId,
                transactionId
            );

            if (!transaction) {
                throw new Error("Transaction not found");
            }

            // Verify user owns this transaction
            const user = await this.getCurrentUser();
            if (!user || transaction.userId !== user.$id) {
                throw new Error("Unauthorized access to transaction");
            }

            // In a real app, you would generate a PDF receipt here
            // For demo, we'll just create a text file with transaction details
            const receiptContent = `
                Receipt for Payment
                ===================
                Transaction ID: ${transaction.$id}
                Amount: ${transaction.amount} ${transaction.currency}
                Date: ${new Date(transaction.$createdAt).toLocaleString()}
                Payment Method: ${transaction.paymentMethod}
                Status: ${transaction.status}
            `;

            // Create a temporary file
            const fileName = `receipt_${transaction.$id}.txt`;
            const fileBlob = new Blob([receiptContent], { type: "text/plain" });

            // Upload to Appwrite Storage
            const file = await storage.createFile(
                config.receiptsBucketId,
                ID.unique(),
                fileBlob,
                fileName
            );

            // Get download URL
            const receiptUrl = storage.getFileDownload(config.receiptsBucketId, file.$id);

            // Update transaction with receipt URL
            await databases.updateDocument(
                config.databaseId!,
                config.transactionsCollectionId,
                transaction.$id,
                { receiptUrl }
            );

            return receiptUrl.toString();
        } catch (error: any) {
            console.error("Appwrite service :: generateReceipt() :: Error", error);
            throw new Error(error?.message || "Failed to generate receipt.");
        }
    }
}


export async function getCardsDoctors() {
  try {
    const result = await databases.listDocuments(
      config.databaseId!,
      config.doctorcollectionId!,
      [Query.orderAsc("createdAt"), Query.limit(5)]
    );

    return result.documents;
  } catch (error) {
    console.error(error);
    return [];
  }
}
export async function getHealthCards({filter, query, limit}: {
    filter: string;
    query: string;
    limit?: number;
}) {
  try {
    const buildQuery = [Query.orderDesc('$createdAt')];
    if (filter && filter !== 'All') {
      buildQuery.push(Query.equal('type', filter));
    }

    if (query) {
      buildQuery.push(
        Query.or([
          Query.search('name', query),
          Query.search('description', query),
          Query.search('category', query),
          Query.search('location', query),
        ])
      );
    }

    if (limit) {
      buildQuery.push(Query.limit(limit));
    }

    const result = await databases.listDocuments(
      config.databaseId!,
      config.doctorcollectionId!,
      buildQuery
    );

    return result.documents;
  } catch (error) {
    console.error(error);
    return [];
  }
}

const appwriteServiceInstance = new AppwriteService();
export default appwriteServiceInstance;

export const createEmail = appwriteServiceInstance.createUserAccount;
export const login = appwriteServiceInstance.login;
export const GoogleLogin = appwriteServiceInstance.GoogleLogin;
export const getCurrentUser = appwriteServiceInstance.getCurrentUser;
export const logoutUser = appwriteServiceInstance.logout;
export const createMedicalRecord = appwriteServiceInstance.createMedicalRecord;
export const getMedicalRecord = appwriteServiceInstance.getMedicalRecord;
export const updateMedicalRecord = appwriteServiceInstance.updateMedicalRecord;


