import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://vlvysrplqehlntymexhw.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZsdnlzcnBscWVobG50eW1leGh3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4MzM3ODMsImV4cCI6MjExMzQwOTc4M30.6p6Qn-YCv3KM9-vZZ0S3uzsCM2lexSiXE3IsvFMgbsc";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
