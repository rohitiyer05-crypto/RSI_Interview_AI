'use client';
import Image from 'next/image'
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import {useEffect,useState} from "react"
import {vapi} from '@/lib/vapi.sdk'
import { saveInterview } from "@/lib/actions/interview.action";

enum CallStatus{
    INACTIVE='INACTIVE',
    CONNECTING='CONNECTING',
    ACTIVE='ACTIVE',
    FINISHED='FINISHED',
}
interface SavedMessage{
    role:'user'|'system'|'assistant';
    content:string;
}

const Agent= ({userName,userId,type}: AgentProps)=>{
                          
    const router=useRouter();
    const [isSpeaking, setIsSpeaking]= useState(false);
    const [callStatus,setCallStatus]= useState<CallStatus>(CallStatus.INACTIVE);
    const [messages,setMessages]= useState<SavedMessage[]>([]);


    useEffect(()=>{
        const onCallstart=()=> setCallStatus(CallStatus.ACTIVE);
        const onCallEnd=()=> setCallStatus(CallStatus.FINISHED);

        const onMessage=(message:Message)=>{
            if(message.type=='transcript'&& message.transcriptType=='final'){
                const newMessage={role: message.role,content: message.transcript}
                setMessages((prev)=>[...prev,newMessage]);
            }
        }

        const onSpeechStart=()=> setIsSpeaking(true);
        const onSpeechEnd=()=> setIsSpeaking(false);

        const onError=(error:Error)=> console.log('Error',error);

        vapi.on('call-start',onCallstart);
        vapi.on('call-end',onCallEnd);
        vapi.on('message',onMessage);
        vapi.on('speech-start',onSpeechStart);
        vapi.on('speech-end',onSpeechEnd);
        vapi.on('error',onError);

        return()=>{
            vapi.off('call-start',onCallstart);
            vapi.off('call-end',onCallEnd);
            vapi.off('message',onMessage);
            vapi.off('speech-start',onSpeechStart);
            vapi.off('speech-end',onSpeechEnd);
            vapi.off('error',onError);
        }

    },[])

    useEffect(() => {
      if (callStatus === CallStatus.FINISHED) {

        const handleSave = async () => {
          try {
            const questions = messages
              .filter(m => m.role === 'assistant' && m.content.includes('?'))
              .map(m => m.content);

            const answers = messages
              .filter(m => m.role === 'user')
              .map(m => m.content);

            console.log("Saving to Firestore...");

            await saveInterview({
              userId: userId,
              questions,
              answers,
              score: 0,
              title:type=="generate" ?"Generated Interview" : "Interview",
              type:type,
              techStack:["Backend"],

            });

            console.log("✅ Interview saved");
          } catch (error) {
            console.error("❌ Save failed", error);
          }

          router.push('/');
        };

        handleSave();
      }
    }, [callStatus]);

   const handleCall = async () => {
      try {
        setCallStatus(CallStatus.CONNECTING);

        await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!, {
          variableValues: {
            username: userName,
          },
        });

        console.log("CALL STARTED");
      } catch (error) {
        console.error("CALL FAILED:", error);
      }
    };

    const handleDisconnect=async()=>{
        setCallStatus(CallStatus.FINISHED);
        vapi.stop();
    }

    const latestMessage= messages[messages.length-1]?.content;
    const isCallInactiveOrFinished= callStatus== CallStatus.INACTIVE || callStatus== CallStatus.FINISHED;
    

    return(
        <>
        <div className="call-view">
            <div className="card-border">
                <div className="card-content">
                <div className="avatar">
                    <Image src="/ai-avatar.png" alt="vapi" width={65}
                    height={54} className="object-cover"/>
                    {isSpeaking && <span className="animate-speak"/>}
                </div>
                <h3> AI Interviewer </h3>
            </div>
            </div>

            <div className="card-border">
                <div className="card-content">
                    <Image src="/user-avatar.png" alt="user avatar" width={540} height={540} className="rounded-full object-cover size-[120px]" />
                    <h3> {userName}</h3>
                </div>
            </div>
        </div>

        {messages.length >0 && (
            <div className="transcript-border">
                <div className="transcript">
                    <p key={latestMessage} className={cn('transition-opacity duration-500 opacity-0','animate-fadeIn opacity-100')}>
                        {latestMessage}
                    </p>
                </div>
            </div>
        )}

        <div className="w-full flex justify-center">
            {callStatus !== 'ACTIVE'? (
                <button className="relative btn-call" onClick={handleCall}>
                    <span className={cn('absolute animate-ping rounded-full opacity-75',callStatus !=='CONNECTING' && 'hidden')}/>
                    <span>
                        {isCallInactiveOrFinished ? 'CALL' : '. . .'}
                    </span>
                </button>
            ) : (
                <button className="btn-disconnect" onClick={handleDisconnect}>
                    End
                </button>
            )}
        </div>
        </> 
    )
}

export default Agent