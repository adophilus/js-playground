import { useState, type FormEvent } from "react"
import { Button } from "@ui-sdk/react/button"
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/react/password-input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select"
import { useMe, useSignIn, useSignOut, useSignUp } from "../api/hooks"
import type { SignUpInput } from "../api/client"
import { PostJobDialog } from "./post-job-dialog"

const roleItems: { value: SignUpInput["role"]; label: string }[] = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
]

export function AuthArea() {
  const { data: me } = useMe()
  const [open, setOpen] = useState(false)
  const signOut = useSignOut()

  if (me) {
    return (
      <div data-slot="auth-area">
        {me.role === "admin" && <PostJobDialog />}
        <span data-slot="user-chip">
          <span data-slot="user-name">{me.name}</span>
          <span data-slot="badge">{roleItems.find((r) => r.value === me.role)?.label}</span>
        </span>
        <Button onClick={() => signOut.mutate()}>Sign out</Button>
      </div>
    )
  }

  return (
    <div data-slot="auth-area">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button />}>Sign in</DialogTrigger>
        <DialogBackdrop />
        <DialogContent>
          <AuthDialog onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AuthDialog({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin")
  const signIn = useSignIn()
  const signUp = useSignUp()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (mode === "signin") {
      signIn.mutate(
        {
          email: String(data.get("email")),
          password: String(data.get("password")),
        },
        { onSuccess: onDone },
      )
    } else {
      signUp.mutate(
        {
          name: String(data.get("name")),
          email: String(data.get("email")),
          password: String(data.get("password")),
          role: (data.get("role") ?? "user") as SignUpInput["role"],
        },
        { onSuccess: onDone },
      )
    }
  }

  return (
    <>
      <DialogTitle>Welcome to Grove</DialogTitle>
      <DialogDescription>
        {mode === "signin"
          ? "Sign in to apply, save and track roles."
          : "Create an account to apply for roles."}
      </DialogDescription>
      <form data-slot="dialog-form" onSubmit={submit}>
        {mode === "signup" && (
          <Field name="name">
            <FieldLabel>Name</FieldLabel>
            <Input required autoComplete="name" />
          </Field>
        )}
        <Field name="email">
          <FieldLabel>Email</FieldLabel>
          <Input type="email" required autoComplete="email" />
        </Field>
        <Field name="password">
          <FieldLabel>Password</FieldLabel>
          <PasswordInput
            required
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
          >
            <PasswordInputControl />
            <PasswordInputToggle aria-label="Show password" />
          </PasswordInput>
        </Field>
        {mode === "signup" && (
          <Field name="role">
            <FieldLabel>Role</FieldLabel>
            <Select items={roleItems} defaultValue="user">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {roleItems.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                    <SelectItemIndicator />
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
        {(signIn.isError || signUp.isError) && (
          <p data-slot="form-error" role="alert">
            That didn't work. Check your details and try again.
          </p>
        )}
        <div data-slot="dialog-actions">
          <Button type="button" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit">
            {mode === "signin" ? "Continue" : "Create account"}
          </Button>
        </div>
      </form>
      <Button
        data-slot="auth-mode-toggle"
        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
      >
        {mode === "signin" ? "Create an account" : "I already have an account"}
      </Button>
    </>
  )
}
