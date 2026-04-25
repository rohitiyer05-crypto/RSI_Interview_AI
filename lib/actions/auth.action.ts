'use server';

import { db ,auth} from "@/app/components/firebase/admin";
import { User } from "firebase/auth";
import { cookies } from "next/headers";

const ONE_WEEK_IN_MS= 60 * 60 * 24 * 7 * 1000;
export async function signUp(params: SignUpParams){
    const { uid, name, email} = params;

    try{
        const userRecord = await db.collection('users').doc(uid).get();
        if(userRecord.exists){
            return{
                success: false,
                message: 'User already exists. Please log in instead.',
            }
        }

        await db.collection('users').doc(uid).set({
            name,
            email,
            createdAt: new Date().toISOString(),
        })
        return{
            success: true,
            message: 'User created successfully. Please sign in.',
        }

    }catch(e: any){
        console.error("Error signing up:", e);


        if(e.code==='auth/email-already-exists'){
            return{
                success: false,
                message: 'Email already exists. Please use a different email or log in.',
            }
    }

        return{
            success: false,
            message: 'An error occurred during sign up. Please try again later.',
        }
    }



}


export async function signIn(params: SignInParams){
    const { email, idToken} = params;

    try{
        const userRecord=await auth.getUserByEmail(email);
        if(!userRecord){
            return{
                success: false,
                message: 'No user found with this email. Please sign up first.',
            }
        }
        await setSessionCookie(idToken);




    }catch(e){
        console.log(e);

        return{
            success: false,
            message:'failed to sign in. Please try again later.',
        }
    }
}



export async function setSessionCookie(idToken: string){
    const cookieStore=await cookies();

    const sessionCookie=await auth.createSessionCookie(idToken, {expiresIn: 60 * 60 * 24 * 7 * 1000})
    cookieStore.set('session', sessionCookie, {
        maxAge: ONE_WEEK_IN_MS,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        sameSite: 'lax',
    })


}

export async function getCurrentUser(): Promise<User | null>{
    const cookieStore=await cookies();
    const sessionCookie=cookieStore.get('session')?.value;
    if(!sessionCookie)
        return null;
        
        try{
            const decodedClaims=await auth.verifySessionCookie(sessionCookie, true);
            const userRecord= await db.collection('users').doc(decodedClaims.uid).get();

            if(!userRecord.exists)
                return null;
           return {
  ...(userRecord.data() as object),
  id: userRecord.id,
} as unknown as User;
        
            

        }catch(e){
            console.log(e);
            return null;
        }       
    }


export async function isAuthenticated(){
    const user=await getCurrentUser();
    return !!user;
}  

export async function getInterviewByUserId(userId: string): Promise<Interview[] |null>{
    const Interviews= await db
    .collection('interviews').where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .get();

    return Interviews.docs.map((doc)=> ({
        id:doc.id,
        ... doc.data()
        })) as interview[];
}

export async function getLatestInterviews(params: GetLatestInterviewsParams): Promise<Interview[] |null>{
    const{ userId ,limit=20}= params;
    const Interviews= await db
    .collection('interviews')
    .orderBy('createdAt', 'desc')
    .where('finalized','==',true)
    .where('userId', '!=', userId)
    .limit(limit)
   
    .get();

    return Interviews.docs.map((doc)=> ({
        id:doc.id,
        ... doc.data()
        })) as interview[];
}