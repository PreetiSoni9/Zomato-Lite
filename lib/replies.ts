// The largest number a Postgres INTEGER column can hold.
const MAX_ID = 2147483647;

// Reads an id from a web address. Null when it could not be a real id.
export function readId(text: string) {
  const id = Number(text);
  return /^\d+$/.test(text) && id <= MAX_ID ? id : null;
}

// An answer that says what went wrong, in plain English.
export function problem(status: number, error: string) {
  return Response.json({ error }, { status });
}

// Runs an endpoint. If something unexpected breaks, answers with a 500.
export async function answer(work: () => Promise<Response>) {
  try {
    return await work();
  } catch (error) {
    console.error(error);
    return problem(500, "Something broke on our side. Please try again.");
  }
}
