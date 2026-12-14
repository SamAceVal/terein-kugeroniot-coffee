import { Suspense } from "react";
import { login } from "../actions";
import { Flash, type Search } from "../ui";

export default function Page({ searchParams }: { searchParams: Search }) {
  return (
    <div className="narrow">
      <h1>Staff sign in</h1>
      <Suspense><Flash searchParams={searchParams} /></Suspense>
      <form action={login}>
        <label>Password<input id="password" name="password" type="password" required autoComplete="current-password" /></label>
        <button>Sign in</button>
      </form>
    </div>
  );
}
