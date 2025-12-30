import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";

const app = new Hono<{ Bindings: Env }>();

// Admin login
app.post("/api/auth/admin", zValidator("json", z.object({
  username: z.string(),
  password: z.string(),
})), async (c) => {
  const { username, password } = c.req.valid("json");
  
  const admin = await c.env.DB.prepare(
    "SELECT * FROM admin_users WHERE username = ? AND password_hash = ?"
  ).bind(username, password).first();
  
  if (!admin) {
    return c.json({ error: "Invalid credentials" }, 401);
  }
  
  return c.json({ 
    success: true, 
    user: { 
      id: admin.id, 
      username: admin.username,
      role: 'admin' 
    } 
  });
});

// Volunteer login
app.post("/api/auth/volunteer", zValidator("json", z.object({
  uniqueCode: z.string(),
})), async (c) => {
  const { uniqueCode } = c.req.valid("json");
  
  const volunteer = await c.env.DB.prepare(
    "SELECT * FROM volunteers WHERE unique_code = ?"
  ).bind(uniqueCode).first();
  
  if (!volunteer) {
    return c.json({ error: "Invalid code" }, 401);
  }
  
  return c.json({ 
    success: true, 
    user: { 
      id: volunteer.id, 
      name: volunteer.name,
      uniqueCode: volunteer.unique_code,
      role: volunteer.is_temp_admin ? 'admin' : 'volunteer'
    } 
  });
});

// Educational Centers
app.get("/api/centers", async (c) => {
  const centers = await c.env.DB.prepare(
    "SELECT * FROM educational_centers ORDER BY name"
  ).all();
  
  return c.json(centers.results || []);
});

app.post("/api/centers", zValidator("json", z.object({
  name: z.string(),
  address: z.string().optional(),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
})), async (c) => {
  const data = c.req.valid("json");
  
  const result = await c.env.DB.prepare(
    "INSERT INTO educational_centers (name, address, contact_person, phone) VALUES (?, ?, ?, ?)"
  ).bind(data.name, data.address || null, data.contactPerson || null, data.phone || null).run();
  
  return c.json({ success: true, id: result.meta.last_row_id });
});

app.delete("/api/centers/:id", async (c) => {
  const id = c.req.param("id");
  
  await c.env.DB.prepare("DELETE FROM educational_centers WHERE id = ?").bind(id).run();
  
  return c.json({ success: true });
});

// Workshops
app.get("/api/workshops", async (c) => {
  const workshops = await c.env.DB.prepare(`
    SELECT 
      w.*,
      ec.name as center_name
    FROM workshops w
    LEFT JOIN educational_centers ec ON w.center_id = ec.id
    ORDER BY w.workshop_date DESC
  `).all();
  
  return c.json(workshops.results || []);
});

app.get("/api/workshops/center/:centerId", async (c) => {
  const centerId = c.req.param("centerId");
  
  const workshops = await c.env.DB.prepare(
    "SELECT * FROM workshops WHERE center_id = ? ORDER BY workshop_date"
  ).bind(centerId).all();
  
  return c.json(workshops.results || []);
});

app.post("/api/workshops", zValidator("json", z.object({
  centerId: z.number(),
  title: z.string(),
  description: z.string().optional(),
  workshopDate: z.string(),
  status: z.string().optional(),
  volunteerIds: z.array(z.number()).optional(),
})), async (c) => {
  const data = c.req.valid("json");
  
  const result = await c.env.DB.prepare(
    "INSERT INTO workshops (center_id, title, description, workshop_date, status) VALUES (?, ?, ?, ?, ?)"
  ).bind(
    data.centerId, 
    data.title, 
    data.description || null, 
    data.workshopDate, 
    data.status || 'waiting'
  ).run();
  
  const workshopId = result.meta.last_row_id;
  
  if (data.volunteerIds && data.volunteerIds.length > 0) {
    for (const volunteerId of data.volunteerIds) {
      await c.env.DB.prepare(
        "INSERT INTO workshop_volunteers (workshop_id, volunteer_id) VALUES (?, ?)"
      ).bind(workshopId, volunteerId).run();
    }
  }
  
  return c.json({ success: true, id: workshopId });
});

app.delete("/api/workshops/:id", async (c) => {
  const id = c.req.param("id");
  
  await c.env.DB.prepare("DELETE FROM workshop_volunteers WHERE workshop_id = ?").bind(id).run();
  await c.env.DB.prepare("DELETE FROM workshops WHERE id = ?").bind(id).run();
  
  return c.json({ success: true });
});

app.patch("/api/workshops/:id", zValidator("json", z.object({
  status: z.string().optional(),
  title: z.string().optional(),
  workshopDate: z.string().optional(),
})), async (c) => {
  const id = c.req.param("id");
  const data = c.req.valid("json");
  
  const updates: string[] = [];
  const bindings: any[] = [];
  
  if (data.status) {
    updates.push("status = ?");
    bindings.push(data.status);
  }
  if (data.title) {
    updates.push("title = ?");
    bindings.push(data.title);
  }
  if (data.workshopDate) {
    updates.push("workshop_date = ?");
    bindings.push(data.workshopDate);
  }
  
  if (updates.length > 0) {
    bindings.push(id);
    await c.env.DB.prepare(
      `UPDATE workshops SET ${updates.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    ).bind(...bindings).run();
  }
  
  return c.json({ success: true });
});

// Volunteers
app.get("/api/volunteers", async (c) => {
  const volunteers = await c.env.DB.prepare(
    "SELECT * FROM volunteers ORDER BY points DESC"
  ).all();
  
  // Get completed workshop counts for each volunteer
  const volunteersWithCounts = await Promise.all(
    (volunteers.results || []).map(async (volunteer: any) => {
      const completedCount = await c.env.DB.prepare(`
        SELECT COUNT(*) as count 
        FROM workshop_volunteers wv
        JOIN workshops w ON wv.workshop_id = w.id
        WHERE wv.volunteer_id = ? AND w.status = 'completed'
      `).bind(volunteer.id).first();
      
      return {
        ...volunteer,
        completed_workshops: completedCount?.count || 0
      };
    })
  );
  
  return c.json(volunteersWithCounts);
});

app.post("/api/volunteers", zValidator("json", z.object({
  name: z.string(),
  uniqueCode: z.string(),
  email: z.string().optional(),
  phone: z.string().optional(),
})), async (c) => {
  const data = c.req.valid("json");
  
  const result = await c.env.DB.prepare(
    "INSERT INTO volunteers (name, unique_code, email, phone) VALUES (?, ?, ?, ?)"
  ).bind(data.name, data.uniqueCode, data.email || null, data.phone || null).run();
  
  return c.json({ success: true, id: result.meta.last_row_id });
});

app.patch("/api/volunteers/:id", zValidator("json", z.object({
  isActive: z.boolean().optional(),
  isTempAdmin: z.boolean().optional(),
  points: z.number().optional(),
})), async (c) => {
  const id = c.req.param("id");
  const data = c.req.valid("json");
  
  const updates: string[] = [];
  const bindings: any[] = [];
  
  if (data.isActive !== undefined) {
    updates.push("is_active = ?");
    bindings.push(data.isActive ? 1 : 0);
  }
  if (data.isTempAdmin !== undefined) {
    updates.push("is_temp_admin = ?");
    bindings.push(data.isTempAdmin ? 1 : 0);
  }
  if (data.points !== undefined) {
    updates.push("points = ?");
    bindings.push(data.points);
  }
  
  if (updates.length > 0) {
    bindings.push(id);
    await c.env.DB.prepare(
      `UPDATE volunteers SET ${updates.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    ).bind(...bindings).run();
  }
  
  return c.json({ success: true });
});

app.delete("/api/volunteers/:id", async (c) => {
  const id = c.req.param("id");
  
  await c.env.DB.prepare("DELETE FROM volunteers WHERE id = ?").bind(id).run();
  
  return c.json({ success: true });
});

// Evaluations
app.get("/api/evaluations", async (c) => {
  const evaluations = await c.env.DB.prepare(
    "SELECT * FROM evaluations ORDER BY event_date DESC"
  ).all();
  
  return c.json(evaluations.results || []);
});

app.post("/api/evaluations", zValidator("json", z.object({
  eventName: z.string(),
  eventDate: z.string(),
  rating: z.string().optional(),
  boardVolunteers: z.array(z.number()).optional(),
  controlVolunteers: z.array(z.number()).optional(),
})), async (c) => {
  const data = c.req.valid("json");
  
  const result = await c.env.DB.prepare(
    "INSERT INTO evaluations (event_name, event_date, rating) VALUES (?, ?, ?)"
  ).bind(data.eventName, data.eventDate, data.rating || null).run();
  
  const evaluationId = result.meta.last_row_id;
  
  if (data.boardVolunteers && data.boardVolunteers.length > 0) {
    for (const volunteerId of data.boardVolunteers) {
      await c.env.DB.prepare(
        "INSERT INTO evaluation_volunteers (evaluation_id, volunteer_id, role) VALUES (?, ?, ?)"
      ).bind(evaluationId, volunteerId, 'mesa_directiva').run();
    }
  }
  
  if (data.controlVolunteers && data.controlVolunteers.length > 0) {
    for (const volunteerId of data.controlVolunteers) {
      await c.env.DB.prepare(
        "INSERT INTO evaluation_volunteers (evaluation_id, volunteer_id, role) VALUES (?, ?, ?)"
      ).bind(evaluationId, volunteerId, 'evaluacion_control').run();
    }
  }
  
  return c.json({ success: true, id: evaluationId });
});

app.delete("/api/evaluations/:id", async (c) => {
  const id = c.req.param("id");
  
  await c.env.DB.prepare("DELETE FROM evaluation_volunteers WHERE evaluation_id = ?").bind(id).run();
  await c.env.DB.prepare("DELETE FROM evaluations WHERE id = ?").bind(id).run();
  
  return c.json({ success: true });
});

app.patch("/api/evaluations/:id", zValidator("json", z.object({
  rating: z.string().optional(),
  reportUrl: z.string().optional(),
})), async (c) => {
  const id = c.req.param("id");
  const data = c.req.valid("json");
  
  const updates: string[] = [];
  const bindings: any[] = [];
  
  if (data.rating) {
    updates.push("rating = ?");
    bindings.push(data.rating);
  }
  if (data.reportUrl) {
    updates.push("report_url = ?");
    bindings.push(data.reportUrl);
  }
  
  if (updates.length > 0) {
    bindings.push(id);
    await c.env.DB.prepare(
      `UPDATE evaluations SET ${updates.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
    ).bind(...bindings).run();
  }
  
  return c.json({ success: true });
});

// File Upload
app.post("/api/upload", async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File;
  const type = formData.get('type') as string;
  const id = formData.get('id') as string;
  
  if (!file) {
    return c.json({ error: 'No file provided' }, 400);
  }
  
  const key = `${type}/${id}/${file.name}`;
  
  await c.env.R2_BUCKET.put(key, file.stream(), {
    httpMetadata: {
      contentType: file.type,
    },
  });
  
  const url = `/api/files/${encodeURIComponent(key)}`;
  
  // Update database based on type
  if (type === 'evaluations') {
    await c.env.DB.prepare(
      "UPDATE evaluations SET report_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).bind(url, id).run();
  } else if (type === 'centers') {
    await c.env.DB.prepare(
      "UPDATE educational_centers SET logo_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).bind(url, id).run();
  } else if (type === 'volunteers') {
    await c.env.DB.prepare(
      "UPDATE volunteers SET logo_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).bind(url, id).run();
  }
  
  return c.json({ success: true, url });
});

// File Download
app.get("/api/files/:key{.+}", async (c) => {
  const key = decodeURIComponent(c.req.param("key"));
  const object = await c.env.R2_BUCKET.get(key);
  
  if (!object) {
    return c.json({ error: 'File not found' }, 404);
  }
  
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  
  return c.body(object.body, { headers });
});

// App Settings
app.get("/api/settings", async (c) => {
  const settings = await c.env.DB.prepare(
    "SELECT * FROM app_settings ORDER BY id DESC LIMIT 1"
  ).first();
  
  return c.json(settings || { app_name: 'TrainHub', theme: 'light' });
});

app.patch("/api/settings", zValidator("json", z.object({
  appName: z.string().optional(),
  appLogoUrl: z.string().optional(),
  theme: z.string().optional(),
})), async (c) => {
  const data = c.req.valid("json");
  
  const updates: string[] = [];
  const bindings: any[] = [];
  
  if (data.appName) {
    updates.push("app_name = ?");
    bindings.push(data.appName);
  }
  if (data.appLogoUrl !== undefined) {
    updates.push("app_logo_url = ?");
    bindings.push(data.appLogoUrl);
  }
  if (data.theme) {
    updates.push("theme = ?");
    bindings.push(data.theme);
  }
  
  if (updates.length > 0) {
    await c.env.DB.prepare(
      `UPDATE app_settings SET ${updates.join(", ")}, updated_at = CURRENT_TIMESTAMP WHERE id = 1`
    ).bind(...bindings).run();
  }
  
  return c.json({ success: true });
});

// Volunteer Stats
app.get("/api/volunteers/:id/stats", async (c) => {
  const id = c.req.param("id");
  
  const volunteer = await c.env.DB.prepare(
    "SELECT * FROM volunteers WHERE id = ?"
  ).bind(id).first();
  
  const completedWorkshops = await c.env.DB.prepare(`
    SELECT COUNT(*) as count 
    FROM workshop_volunteers wv
    JOIN workshops w ON wv.workshop_id = w.id
    WHERE wv.volunteer_id = ? AND w.status = 'completed'
  `).bind(id).first();
  
  const allWorkshops = await c.env.DB.prepare(`
    SELECT w.*, ec.name as center_name
    FROM workshop_volunteers wv
    JOIN workshops w ON wv.workshop_id = w.id
    LEFT JOIN educational_centers ec ON w.center_id = ec.id
    WHERE wv.volunteer_id = ?
    ORDER BY w.workshop_date DESC
  `).bind(id).all();
  
  return c.json({
    volunteer,
    completedCount: completedWorkshops?.count || 0,
    workshops: allWorkshops.results || []
  });
});

// Workshop Details
app.get("/api/workshops/:id", async (c) => {
  const id = c.req.param("id");
  
  const workshop = await c.env.DB.prepare(`
    SELECT w.*, ec.name as center_name, ec.address, ec.contact_person, ec.phone
    FROM workshops w
    LEFT JOIN educational_centers ec ON w.center_id = ec.id
    WHERE w.id = ?
  `).bind(id).first();
  
  const volunteers = await c.env.DB.prepare(`
    SELECT v.*
    FROM workshop_volunteers wv
    JOIN volunteers v ON wv.volunteer_id = v.id
    WHERE wv.workshop_id = ?
  `).bind(id).all();
  
  return c.json({
    ...workshop,
    volunteers: volunteers.results || []
  });
});

// Center Details
app.get("/api/centers/:id", async (c) => {
  const id = c.req.param("id");
  
  const center = await c.env.DB.prepare(
    "SELECT * FROM educational_centers WHERE id = ?"
  ).bind(id).first();
  
  const workshops = await c.env.DB.prepare(
    "SELECT * FROM workshops WHERE center_id = ? ORDER BY workshop_date DESC"
  ).bind(id).all();
  
  return c.json({
    ...center,
    workshops: workshops.results || []
  });
});

export default app;
