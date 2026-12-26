export const inquiryTopics = ["Freelance project", "Development role", "API development"];
export const inquiryLimits = { name: 100, email: 254, body: 5000 };

type Inquiry = { name: string; email: string; body: string; topic: string };
type Validation = { value: Inquiry } | { field: keyof Inquiry; error: string };

function validAddress(email: string) {
  const [local, domain, extra] = email.split("@");
  if (!local || !domain || extra !== undefined || local.length > 64 || !domain.includes("."))
    return false;

  // Only one bare mailbox is valid in Reply-To.
  return (
    local.split(".").every(part => /^[a-z0-9!#$%&'*+/=?^_{}~|`-]+$/i.test(part)) &&
    domain.split(".").every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  );
}

export function validateInquiry(input: Record<string, unknown>): Validation {
  const { name, email, body, topic } = input;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > inquiryLimits.name ||
    /\p{Cc}/u.test(name)
  ) {
    return { field: "name", error: "Please enter your name." };
  }
  if (
    typeof email !== "string" ||
    email.length > inquiryLimits.email ||
    /\p{Cc}/u.test(email) ||
    !validAddress(email.trim())
  ) {
    return { field: "email", error: "Please enter a valid email address." };
  }
  if (typeof body !== "string" || !body.trim() || /\p{Cc}/u.test(body.replace(/[\r\n\t]/g, ""))) {
    return { field: "body", error: "Please enter a message." };
  }
  const message = body.replace(/\r\n?/g, "\n");
  if (message.length > inquiryLimits.body) {
    return { field: "body", error: "Please limit your message to 5,000 characters." };
  }
  if (typeof topic !== "string" || !inquiryTopics.includes(topic)) {
    return { field: "topic", error: "Please choose an inquiry topic." };
  }
  return { value: { name: name.trim(), email: email.trim(), body: message.trim(), topic } };
}
