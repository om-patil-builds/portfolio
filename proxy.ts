import { NextResponse, type NextRequest } from "next/server";
import { projects } from "./content/portfolio";

// Check before the App Router starts streaming so missing studies carry an HTTP 404.
const paths = new Set(projects.map(project => `/work/${project.slug}`));

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, "");
  if (!paths.has(path)) {
    return NextResponse.rewrite(new URL("/missing-case-study", request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = { matcher: "/work/:slug" };
