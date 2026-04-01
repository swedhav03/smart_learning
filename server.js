require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Supabase (Use service-role key for server-side secret operations only)
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.use(cors());
app.use(express.static('./'));
app.use(express.json());

// Explicitly serve index.html on root
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// --- ROUTES ---

// 1. Health/Check
app.get('/status', (req, res) => res.json({ status: 'server-alive' }));

// 2. Auth: Proxy Signup (using Supabase library)
app.post('/api/signup', async (req, res) => {
  const { email, password, name } = req.body;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name || 'New Scholar' } }
  });
  if (error) return res.status(400).json({ success: false, message: error.message });
  res.json({ success: true, user: data.user });
});

// 3. Auth: Proxy Login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return res.status(401).json({ success: false, message: error.message });
  res.json({ success: true, session: data.session, user: data.user });
});

// 4. Data: Fetch All Courses
app.get('/api/courses', async (req, res) => {
  const { data, error } = await supabase.from('courses').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

// 5. Data: Update Progress
app.post('/api/progress', async (req, res) => {
  const { userId, moduleId, status } = req.body;
  const { data, error } = await supabase
    .from('user_progress')
    .upsert({ user_id: userId, module_id: moduleId, status: status })
    .select();
  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true, data });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('=========================================');
  console.log(`  🚀 INCLUSIVE SCHOLAR BACKEND ACTIVE`);
  console.log(`  🌐 URL: http://localhost:${PORT}`);
  console.log(`  📡 Status: ONLINE`);
  console.log('=========================================');
});
