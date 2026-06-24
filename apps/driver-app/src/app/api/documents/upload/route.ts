import { NextResponse } from "next/server";
import { createClient } from "@campus-ride/api/supabase/server";
import { validateDocumentFile, MAX_DOCUMENT_SIZE } from "@campus-ride/utils";

export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const documentType = formData.get("documentType") as string | null;
  const driverId = formData.get("driverId") as string | null;

  if (!file || !documentType || !driverId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Validate file
  const validation = validateDocumentFile(file);
  if (!validation.valid) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  // Verify driver ownership
  const { data: driver } = await supabase
    .from("drivers")
    .select("id")
    .eq("id", driverId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!driver) {
    return NextResponse.json({ error: "Driver not found or access denied" }, { status: 403 });
  }

  // Upload to Supabase Storage with sanitized path
  const sanitizedName = file.name
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .slice(0, 255);
  const path = `${driverId}/${documentType}-${Date.now()}-${sanitizedName}`;

  const { error: uploadError } = await supabase.storage
    .from("driver-documents")
    .upload(path, file, { upsert: true });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: urlData } = supabase.storage.from("driver-documents").getPublicUrl(path);

  // Record in database
  const { error } = await supabase.from("driver_documents").insert({
    driver_id: driverId,
    document_type: documentType,
    file_url: urlData.publicUrl,
    status: "pending",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, url: urlData.publicUrl });
}