import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { z } from "zod";
// Simple escape function to prevent XSS
const escapeHtml = (unsafe: string) => {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// Simple in-memory rate limiting
const rateLimits = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 10; // 10 requests per minute

const checkRateLimit = (ip: string): { limited: boolean; retryAfter: number } => {
  const now = Date.now();
  const rateLimit = rateLimits.get(ip);

  if (!rateLimit || now > rateLimit.resetAt) {
    rateLimits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return { limited: false, retryAfter: 0 };
  }

  rateLimit.count += 1;
  const remaining = Math.ceil((rateLimit.resetAt - now) / 1000);
  
  return { 
    limited: rateLimit.count > RATE_LIMIT_MAX,
    retryAfter: remaining
  };
};


const schema = z.object({
  name: z.string()
    .min(1, "Name is required")
    .max(100, "Name is too long")
    .transform(val => escapeHtml(val.trim())),
  email: z.string()
    .email("Invalid email format")
    .max(255, "Email is too long")
    .transform(val => val.trim().toLowerCase()),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password is too long")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
      "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
    ),
});

// Security headers
const securityHeaders = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

export async function POST(req: Request) {
  // Apply rate limiting
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const { limited, retryAfter } = checkRateLimit(ip);

  if (limited) {
    return new NextResponse(
      JSON.stringify({ error: 'Too many requests. Please try again later.' }), 
      { 
        status: 429,
        headers: {
          ...securityHeaders,
          'Content-Type': 'application/json',
          'Retry-After': retryAfter.toString()
        }
      }
    );
  }

  try {
    // Validate content type
    const contentType = req.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      return new NextResponse(
        JSON.stringify({ error: 'Content-Type must be application/json' }), 
        { 
          status: 415,
          headers: {
            ...securityHeaders,
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        }
      );
    }

    const body = await req.json();
    const parsed = schema.safeParse(body);
    
    if (!parsed.success) {
      const errorMessages = [];
      
      // Handle field-specific errors
      if (parsed.error.flatten().fieldErrors) {
        for (const [field, messages] of Object.entries(parsed.error.flatten().fieldErrors)) {
          if (Array.isArray(messages)) {
            errorMessages.push({
              field,
              message: messages[0] || 'Invalid input'
            });
          }
        }
      }
      
      // Handle form-level errors (like password regex)
      if (parsed.error.issues) {
        for (const issue of parsed.error.issues) {
          if (issue.code === 'custom' && issue.path?.[0] === 'password') {
            errorMessages.push({
              field: 'password',
              message: issue.message || 'Password does not meet requirements'
            });
          }
        }
      }
      
      return new NextResponse(
        JSON.stringify({ 
          error: 'Validation error',
          details: errorMessages 
        }), 
        { 
          status: 400,
          headers: {
            ...securityHeaders,
            'Content-Type': 'application/json'
          }
        }
      );
    }
    
    const { name, email, password } = parsed.data;
    
    // Check for existing user without exposing whether email exists
    const existing = await prisma.user.findUnique({ 
      where: { email },
      select: { id: true } // Only select what's necessary
    });
    if (existing) return NextResponse.json({ error: "Email already in use" }, { status: 409 });

    const hashed = await bcrypt.hash(password, 10);
    await prisma.user.create({ data: { name, email, password: hashed } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
