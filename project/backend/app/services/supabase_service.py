from pathlib import Path

from supabase import Client, create_client

from app.core.config import Settings


class SupabaseStorageService:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.client: Client = create_client(
            str(settings.supabase_url),
            settings.supabase_key,
        )

    def upload_invoice(self, local_path: Path, object_name: str) -> str:
        storage_path = f"invoices/{object_name}"
        with local_path.open("rb") as file_obj:
            self.client.storage.from_(self.settings.supabase_invoice_bucket).upload(
                storage_path,
                file_obj,
                file_options={
                    "content-type": "application/pdf",
                    "upsert": "true",
                },
            )
        return self.client.storage.from_(
            self.settings.supabase_invoice_bucket
        ).get_public_url(storage_path)
