import { Agenda } from "agenda";
import { MongoBackend } from "@agendajs/mongo-backend";

const agenda = new Agenda({
  backend: new MongoBackend({
    uri: process.env.MONGO_URI,
    collection: "agendaJobs"
  })
});

export default agenda;
