import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { parse } from "csv-parse/sync";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.contact.submit.path, async (req, res) => {
    try {
      const input = api.contact.submit.input.parse(req.body);
      const message = await storage.createContactMessage(input);
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.metrics.get.path, async (req, res) => {
    try {
      // Fetch CSV from the public Google Sheet
      const csvUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vR70Nce4rzh4JM-rcRzTRZqUeOCGWOQNVUXZn9JCvvmGFrtH76JFGbeVwgG0Kx6xEZK0JnJ4oM05woA/pub?gid=1392079697&single=true&output=csv';
      
      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch CSV: ${response.statusText}`);
      }
      
      const csvText = await response.text();
      
      // Parse CSV
      // Assuming simple key,value structure based on prompt "Parse key/value pairs only"
      // We'll use a robust parser just in case, or simple split if dependencies are an issue.
      // But we can use 'csv-parse' if available, or just split lines.
      // Let's do a simple line split for robustness without extra heavy deps if possible, 
      // but 'csv-parse' is good. I'll add it to dependencies later. 
      // For now, I'll implement a simple parser since the data is likely simple.
      
      const records: Record<string, string> = {};
      const lines = csvText.split(/\r?\n/);
      
      for (const line of lines) {
        if (!line.trim()) continue;
        const parts = line.split(','); 
        if (parts.length >= 2) {
          const key = parts[0].trim();
          const value = parts[1].trim();
          if (key && value) {
            records[key] = value;
          }
        }
      }
      
      res.json(records);
    } catch (error) {
      console.error('Error fetching metrics:', error);
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  return httpServer;
}
