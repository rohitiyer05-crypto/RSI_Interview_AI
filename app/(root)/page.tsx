import React from 'react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'
import { dummyInterviews } from './constants'
import InterviewCard from '../components/InterviewCard'
import { getCurrentUser, getInterviewByUserId, getLatestInterviews } from '@/lib/actions/auth.action'
import { saveInterview } from "@/lib/actions/interview.action";
// import { getCurrentUser } from "@/lib/actions/auth.action";
const Page = async() => {
  const user=await getCurrentUser();

  const[userInterviews,latestInterviews]= await Promise.all([
    await getInterviewByUserId(user?.id!),
    await getLatestInterviews({userId: user?.id!})
  ]);
  

  const hasPastInterviews= userInterviews?.length>0;
  const hasUpcomingInterviews= latestInterviews?.length>0;
  return (
    <>
     <section className="card-cta">
      <div className="flex flex-col gap-6 max-w-lg">
        <h2>Get Interview-Ready with AI-powered Practice and FeedBack with RsiPrepWise</h2>
        <p className="text-lg">
          Practice on real interview questions, get instant feedback, and boost your confidence for your next job interview. Sign up now to start your journey towards success!
        </p>
        <Button asChild className="btn-primary max-sm:w-full">
          <Link href="/interview">Get Started with an interview</Link>
         
        </Button>
      </div>
        <Image src="/robot.png" alt="robo-dude" width={400} height={400}
      className="max-sm:hidden"/>

     </section>
     <section className="flex flex-col gap-6 mt-8">
      <h2>Your Interview Preparation Journey</h2>
      <div className="interviews-section">
        {
          hasPastInterviews ? (
            userInterviews?.map((interview)=>(
               <InterviewCard {... interview}  key={interview.id}/>

            ))):(
              <p>you haven't taken any interviews yet .</p>

            )}   
      </div>
     </section>
     <section className="flex flex-col gap-6 mt-8">
      <h2>Take an Interview</h2>
      <div className="interviews-section">
          {
          hasUpcomingInterviews ? (
            latestInterviews?.map((interview)=>(
               <InterviewCard {... interview}  key={interview.id}/>

            ))):(
              <p>There are no new interviews available .</p>

            )}   
      </div>
      </section>
    
    </>
  )
}

 export default Page
// function Home() {
//   return (
//     <div className="bg-red-500 text-white text-4xl p-10">
//       Tailwind is Working 🚀
//     </div>
//   );
// }