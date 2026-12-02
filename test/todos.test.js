import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import app from "../src/app.js";
import Todo from "../src/models/Todo.js";

let mongoServer;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

beforeEach(async () => {
  await Todo.deleteMany({});
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

test("creates, lists, edits, completes, and deletes tasks", async () => {
  const created = await request(app).post("/api/todos").send({ text: "Write tests" });
  assert.equal(created.status, 201);
  assert.equal(created.body.todo.text, "Write tests");
  assert.equal(created.body.todo.completed, false);

  const listed = await request(app).get("/api/todos");
  assert.equal(listed.status, 200);
  assert.equal(listed.body.todos.length, 1);

  const edited = await request(app)
    .patch(`/api/todos/${created.body.todo._id}`)
    .send({ text: "Write API tests" });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.todo.text, "Write API tests");

  const completed = await request(app)
    .patch(`/api/todos/${created.body.todo._id}`)
    .send({ completed: true });
  assert.equal(completed.status, 200);
  assert.equal(completed.body.todo.completed, true);

  const deleted = await request(app).delete(`/api/todos/${created.body.todo._id}`);
  assert.equal(deleted.status, 204);
  assert.deepEqual((await request(app).get("/api/todos")).body.todos, []);
});

test("rejects empty task text and invalid task ids", async () => {
  const emptyTask = await request(app).post("/api/todos").send({ text: "   " });
  assert.equal(emptyTask.status, 400);

  const invalidId = await request(app).patch("/api/todos/not-an-id").send({ completed: true });
  assert.equal(invalidId.status, 400);
});
