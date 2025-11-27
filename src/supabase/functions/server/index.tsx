import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { createClient } from '@supabase/supabase-js'
// Direct DB access will be used instead of the KV helper.

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_KEY = process.env.SUPABASE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Helper to verify user
async function verifyUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return null;
  }
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return null;
  }
  
  return user;
}

// Sign up
app.post('/make-server-99eb3aff/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();
    
    if (!email || !password) {
      return c.json({ error: 'Email e senha são obrigatórios' }, 400);
    }
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || '' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });
    
    if (error) {
      console.log('Sign up error:', error);
      return c.json({ error: error.message }, 400);
    }
    
    return c.json({ success: true, user: data.user });
  } catch (error) {
    console.log('Sign up exception:', error);
    return c.json({ error: 'Erro ao criar usuário' }, 500);
  }
});

// Get all people
app.get('/make-server-99eb3aff/people', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
      const { data: people, error } = await supabase
        .from('Pessoas')
        .select('*')
        .eq('user_id', user.id);

      if (error) {
        console.log('Get people DB error:', error);
        return c.json({ error: 'Erro ao buscar pessoas' }, 500);
      }

      return c.json({ people: people || [] });
  } catch (error) {
    console.log('Get people error:', error);
    return c.json({ error: 'Erro ao buscar pessoas' }, 500);
  }
});

// Add person
app.post('/make-server-99eb3aff/people', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const { name } = await c.req.json();
    if (!name) {
      return c.json({ error: 'Nome é obrigatório' }, 400);
    }
    
    const personId = Date.now().toString();
    const insert = { id: personId, user_id: user.id, name };
    const { data, error } = await supabase.from('Pessoas').insert([insert]).select().single();
    if (error) {
      console.log('Add person DB error:', error);
      return c.json({ error: 'Erro ao adicionar pessoa' }, 500);
    }

    const person = data;
    return c.json({ person });
  } catch (error) {
    console.log('Add person error:', error);
    return c.json({ error: 'Erro ao adicionar pessoa' }, 500);
  }
});

// Update person
app.put('/make-server-99eb3aff/people/:id', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const personId = c.req.param('id');
    const { name } = await c.req.json();

    if (!name) {
      return c.json({ error: 'Nome é obrigatório' }, 400);
    }

    const { data, error } = await supabase
      .from('Pessoas')
      .update({ name })
      .eq('id', personId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      console.log('Update person DB error:', error);
      return c.json({ error: 'Erro ao atualizar pessoa' }, 500);
    }

    const person = data;
    return c.json({ person });
  } catch (error) {
    console.log('Update person error:', error);
    return c.json({ error: 'Erro ao atualizar pessoa' }, 500);
  }
});

// Delete person
app.delete('/make-server-99eb3aff/people/:id', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const personId = c.req.param('id');

    const { error } = await supabase.from('Pessoas').delete().eq('id', personId).eq('user_id', user.id);
    if (error) {
      console.log('Delete person DB error:', error);
      return c.json({ error: 'Erro ao excluir pessoa' }, 500);
    }

    // Delete all records for this person
    const { error: recErr } = await supabase.from('Registros').delete().eq('user_id', user.id).eq('person_id', personId);
    if (recErr) {
      console.log('Delete related records DB error:', recErr);
    }

    return c.json({ success: true });
  } catch (error) {
    console.log('Delete person error:', error);
    return c.json({ error: 'Erro ao excluir pessoa' }, 500);
  }
});

// Get all activities
app.get('/make-server-99eb3aff/activities', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const { data: activities, error } = await supabase
      .from('Atividades')
      .select('*')
      .eq('user_id', user.id);

    if (error) {
      console.log('Get activities DB error:', error);
      return c.json({ error: 'Erro ao buscar atividades' }, 500);
    }

    return c.json({ activities: activities || [] });
  } catch (error) {
    console.log('Get activities error:', error);
    return c.json({ error: 'Erro ao buscar atividades' }, 500);
  }
});

// Add activity
app.post('/make-server-99eb3aff/activities', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const { name, points } = await c.req.json();
    if (!name || points === undefined) {
      return c.json({ error: 'Nome e pontos são obrigatórios' }, 400);
    }
    
    const activityId = Date.now().toString();
    const insert = { id: activityId, user_id: user.id, name, points: parseInt(points) };
    const { data, error } = await supabase.from('Atividades').insert([insert]).select().single();
    if (error) {
      console.log('Add activity DB error:', error);
      return c.json({ error: 'Erro ao adicionar atividade' }, 500);
    }

    const activity = data;
    return c.json({ activity });
  } catch (error) {
    console.log('Add activity error:', error);
    return c.json({ error: 'Erro ao adicionar atividade' }, 500);
  }
});

// Update activity
app.put('/make-server-99eb3aff/activities/:id', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const activityId = c.req.param('id');
    const { name, points } = await c.req.json();

    if (!name || points === undefined) {
      return c.json({ error: 'Nome e pontos são obrigatórios' }, 400);
    }

    const { data, error } = await supabase
      .from('Atividades')
      .update({ name, points: parseInt(points) })
      .eq('id', activityId)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      console.log('Update activity DB error:', error);
      return c.json({ error: 'Erro ao atualizar atividade' }, 500);
    }

    const activity = data;
    return c.json({ activity });
  } catch (error) {
    console.log('Update activity error:', error);
    return c.json({ error: 'Erro ao atualizar atividade' }, 500);
  }
});

// Delete activity
app.delete('/make-server-99eb3aff/activities/:id', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const activityId = c.req.param('id');

    const { error } = await supabase.from('Atividades').delete().eq('id', activityId).eq('user_id', user.id);
    if (error) {
      console.log('Delete activity DB error:', error);
      return c.json({ error: 'Erro ao excluir atividade' }, 500);
    }

    // Delete all records for this activity
    const { error: recErr } = await supabase.from('Registros').delete().eq('user_id', user.id).eq('activity_id', activityId);
    if (recErr) {
      console.log('Delete related records DB error:', recErr);
    }

    return c.json({ success: true });
  } catch (error) {
    console.log('Delete activity error:', error);
    return c.json({ error: 'Erro ao excluir atividade' }, 500);
  }
});

// Get all records
app.get('/make-server-99eb3aff/records', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const { data: records, error } = await supabase
      .from('Registros')
      .select('*')
      .eq('user_id', user.id);

    if (error) {
      console.log('Get records DB error:', error);
      return c.json({ error: 'Erro ao buscar registros' }, 500);
    }

    // Map DB columns to frontend expected shape if needed
    const mapped = (records || []).map((r: any) => ({
      id: r.id,
      personId: r.person_id ?? r.personId,
      activityId: r.activity_id ?? r.activityId,
      date: r.date,
    }));

    return c.json({ records: mapped });
  } catch (error) {
    console.log('Get records error:', error);
    return c.json({ error: 'Erro ao buscar registros' }, 500);
  }
});

// Add record
app.post('/make-server-99eb3aff/records', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const { personId, activityId } = await c.req.json();
    if (!personId || !activityId) {
      return c.json({ error: 'Pessoa e atividade são obrigatórios' }, 400);
    }

    const recordId = Date.now().toString();
    const insert = {
      id: recordId,
      user_id: user.id,
      person_id: personId,
      activity_id: activityId,
      date: new Date().toISOString(),
    };

    const { data, error } = await supabase.from('Registros').insert([insert]).select().single();
    if (error) {
      console.log('Add record DB error:', error);
      return c.json({ error: 'Erro ao adicionar registro' }, 500);
    }

    const record = {
      id: data.id,
      personId: data.person_id ?? data.personId,
      activityId: data.activity_id ?? data.activityId,
      date: data.date,
    };

    return c.json({ record });
  } catch (error) {
    console.log('Add record error:', error);
    return c.json({ error: 'Erro ao adicionar registro' }, 500);
  }
});

// Delete record
app.delete('/make-server-99eb3aff/records/:id', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }
    
    const recordId = c.req.param('id');

    const { error } = await supabase.from('Registros').delete().eq('id', recordId).eq('user_id', user.id);
    if (error) {
      console.log('Delete record DB error:', error);
      return c.json({ error: 'Erro ao excluir registro' }, 500);
    }

    return c.json({ success: true });
  } catch (error) {
    console.log('Delete record error:', error);
    return c.json({ error: 'Erro ao excluir registro' }, 500);
  }
});

Deno.serve(app.fetch);
