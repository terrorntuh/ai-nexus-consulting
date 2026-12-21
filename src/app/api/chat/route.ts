// Retire the old public chat route so stale clients cannot call the model.
export function POST() {
  return Response.json(
    { error: 'Public chat has been retired. Please use the website enquiry form.' },
    { status: 410 },
  );
}
