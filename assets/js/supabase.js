const supabaseUrl = 'https://vdxrtwxqispwwdzdndun.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkeHJ0d3hxaXNwd3dkemRuZHVuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0NTI2NjYsImV4cCI6MjA4NjAyODY2Nn0.Agv3-M0nd7iz1c4qwHKyD9aH2pTfRTG0PbNWokJmNYs';
const client = supabase.createClient(supabaseUrl, supabaseKey);
window.supabaseClient = client;
