export const submissionUrl = "https://api.web3forms.com/submit";

export async function submitEnquiry(data: FormData) {
  const payload = new FormData();
  for (const [field, value] of data) payload.set(field, String(value).trim());

  let response: Response;
  let result;
  try {
    response = await fetch(submissionUrl, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: payload,
      signal: AbortSignal.timeout(20000),
    });
    result = await response.json();
  } catch {
    throw new Error("Delivery could not be confirmed. Your details are still here. Check your connection or email me directly.");
  }
  if (!response.ok || result?.success !== true) {
    throw new Error(response.status === 429
      ? "Too many enquiries were sent recently. Please try again later or email me directly."
      : "The form service could not accept your enquiry. Please try again or email me directly.");
  }
}
