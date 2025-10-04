import { UploadDropzone } from "@/components/upload-dropzone"

export default function UploadPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-pretty text-3xl font-semibold">Upload</h1>
      <p className="mt-1 text-muted-foreground">
        Detect helmets and vests from your site photos with clear overlays and JSON output.
      </p>
      <div className="mt-6">
        <UploadDropzone />
      </div>
    </main>
  )
}
