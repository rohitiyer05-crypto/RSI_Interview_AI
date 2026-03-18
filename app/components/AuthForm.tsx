"use client"
import React, { useState } from 'react'
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import Image from "next/image"
import Link from "next/link"
import { toast } from 'sonner'
import FormField from "./FormField"
import { useRouter } from "next/navigation"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"
import { auth } from "@/app/components/firebase/client"
import { signIn, signUp } from '@/lib/actions/auth.action'

type FormType = "sign-in" | "sign-up"

const authFormSchema = (type: FormType) => {
  return z.object({
    name: type === 'sign-up' ? z.string().min(3) : z.string().optional(),
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters"),
  })
}

const AuthForm = ({ type }: { type: FormType }) => {

  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const formSchema = authFormSchema(type)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    }
  })

  async function onsubmit(values: z.infer<typeof formSchema>) {

    try {

      setLoading(true)

      if (type === 'sign-up') {

        const { name, email, password } = values

        const userCredential = await createUserWithEmailAndPassword(auth, email, password)

        const result = await signUp({
          uid: userCredential.user.uid,
          name: name!,
          email,
        })

        if (!result?.success) {
          toast.error(result?.message)
          return
        }

        toast.success('Account created successfully!')
        router.push('/sign-in')

      } else {

        const { email, password } = values

        const userCredential = await signInWithEmailAndPassword(auth, email, password)

        const idToken = await userCredential.user.getIdToken()

        if (!idToken) {
          toast.error('Failed to retrieve authentication token. Please try again.')
          return
        }

        await signIn({
          email,
          idToken,
        })

        toast.success('Signed in successfully!')
        router.push('/')

      }

    } catch (error: any) {

      console.log(error)

      const message =
        error?.message?.replace("Firebase:", "") ||
        "Something went wrong. Please try again."

      toast.error(message)

    } finally {
      setLoading(false)
    }
  }

  const isSignIn = type === 'sign-in'

  return (
    <div className="card-border lg:min-w-[566px]">
      <div className="flex flex-col gap-6 card py-14 px-10">

        <div className="flex flex-row gap-2 justify-center">
          <Image src="/logo.svg" alt="logo" height={32} width={38} />
          <h2 className="text-primary-100">RsiPrepWise</h2>
        </div>

        <h3>Practice job interviews with AI</h3>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onsubmit)}
            className="w-full space-y-6 mt-4 form"
          >

            {!isSignIn && (
              <FormField
                control={form.control}
                name="name"
                label="Name"
                placeholder="Your Name"
              />
            )}

            <FormField
              control={form.control}
              name="email"
              label="Email"
              placeholder="Your email address"
              type="email"
            />

            <FormField
              control={form.control}
              name="password"
              label="Password"
              placeholder="Enter Your Password"
              type="password"
            />

            <Button
              className="btn"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isSignIn
                  ? "sign-in"
                  : "Create an Account"}
            </Button>

          </form>
        </Form>

        <p className="text-center">
          {isSignIn ? "Don't have an account?" : "Already have an account?"}

          <Link
            href={!isSignIn ? "/sign-in" : "/sign-up"}
            className="font-bold text-user-primary ml-1"
          >
            {!isSignIn ? "Sign In" : "Sign Up"}
          </Link>
        </p>

      </div>
    </div>
  )
}

export default AuthForm