export async function POST(request) {
  const formData = await request.formData();
  const imageFile = formData.get("image");

  const bgFormData = new FormData();
  bgFormData.append("image_file", imageFile);
  bgFormData.append("size", "auto");

  const response = await fetch("https://api.remove.bg/v1.0/removebg", {
    method: "POST",
    headers: {
      "X-Api-Key": process.env.REMOVE_BG_API_KEY,
    },
    body: bgFormData,
  });

  if (!response.ok) {
    const error = await response.json();
    return Response.json({ error: error.errors }, { status: response.status });
  }

  const imageBuffer = await response.arrayBuffer();
  return new Response(imageBuffer, {
    headers: { "Content-Type": "image/png" },
  });
}