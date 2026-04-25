import React from 'react'
import Agent from '@/app/components/Agent'
// import { getCurrentUser } from '@/lib/actions/auth.action'
import { saveInterview } from "@/lib/actions/interview.action";
import { getCurrentUser } from "@/lib/actions/auth.action";
const Page= async()=>{

    const user= await getCurrentUser();

    return(
        <>

          <h3> Interview Generation</h3>

          <Agent userName={user?.name} userId={user?.id} type="generate" />
        
        
        </>

    )
}
 
export default Page