import { auth } from './firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errorMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };

  const errorCode = (error as any)?.code || '';
  const isNetworkUnavailable = 
    errorCode === 'unavailable' ||
    errorCode === 'deadline-exceeded' ||
    errorMessage.includes('unavailable') || 
    errorMessage.includes('Could not reach Cloud Firestore') ||
    errorMessage.includes('The operation could not be completed') ||
    errorMessage.includes('offline') ||
    errorMessage.includes('Failed to get document') ||
    errorMessage.includes('deadline-exceeded') ||
    errorMessage.includes('client is offline') ||
    errorMessage.includes('network');

  if (isNetworkUnavailable) {
    console.info('Firestore is operating in offline mode or syncing in background:', errorMessage);
    return;
  }

  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
