import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mysql from "mysql2/promise";
import { execSync } from "child_process";
import https from "https";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Read the Excel file using pandas via Python

const pythonScript = `
import pandas as pd
import json
from datetime import datetime

# Read the Excel file
file_path = '/home/ubuntu/upload/Próximasfestas.xlsx'
df = pd.read_excel(file_path, sheet_name='Próximas Festas', header=2)

# Clean and prepare the data
parties = []
for idx, row in df.iterrows():
    # Skip rows with missing critical data
    if pd.isna(row['Código']) or pd.isna(row['Cliente']):
        continue
    
    try:
        # Convert dates to ISO format
        closing_date = pd.to_datetime(row['Data de Fechamento']).strftime('%Y-%m-%d %H:%M:%S')
        party_date = pd.to_datetime(row['Data da Festa']).strftime('%Y-%m-%d %H:%M:%S') if pd.notna(row['Data da Festa']) else None
        
        # Get payment values
        payment1 = int(row['Pagamento']) if pd.notna(row['Pagamento']) else 0
        payment2 = int(row['Pagamento.1']) if pd.notna(row['Pagamento.1']) else 0
        payment3 = int(row['Pagamento.2']) if pd.notna(row['Pagamento.2']) else 0
        
        total_received = payment1 + payment2 + payment3
        
        party = {
            'code': str(row['Código']).strip(),
            'clientName': str(row['Cliente']).strip(),
            'closingDate': closing_date,
            'partyDate': party_date,
            'partyValue': int(row['Valor da Festa']),
            'receivedValue': total_received,
            'guests': int(row['Convidados']) if pd.notna(row['Convidados']) else None,
            'phone': str(row['Telefone']).strip() if pd.notna(row['Telefone']) else None,
            'payments': [
                {'amount': payment1, 'date': closing_date},
                {'amount': payment2, 'date': closing_date} if payment2 > 0 else None,
                {'amount': payment3, 'date': closing_date} if payment3 > 0 else None,
            ]
        }
        
        # Remove None payments
        party['payments'] = [p for p in party['payments'] if p is not None]
        
        parties.append(party)
    except Exception as e:
        print(f"Error processing row {idx}: {e}")
        continue

print(json.dumps(parties, indent=2))
`;

let partiesData;
try {
  const output = execSync(`python3 -c "${pythonScript.replace(/"/g, '\\"')}"`, {
    encoding: "utf-8",
  });
  partiesData = JSON.parse(output);
  console.log(`✓ Loaded ${partiesData.length} parties from Excel`);
} catch (error) {
  console.error("Error loading data from Excel:", error.message);
  process.exit(1);
}

// Get database URL from environment
const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error("DATABASE_URL environment variable not set");
  process.exit(1);
}

// Parse the database URL
const url = new URL(dbUrl);
const connection = await mysql.createConnection({
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  port: url.port || 3306,
  ssl: {
    rejectUnauthorized: false,
  },
});

try {
  console.log("Inserting parties into database...");

  for (const party of partiesData) {
    // Insert party
    const [partyResult] = await connection.execute(
      `INSERT INTO parties (code, clientName, closingDate, partyDate, partyValue, receivedValue, guests, phone) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        party.code,
        party.clientName,
        party.closingDate,
        party.partyDate,
        party.partyValue,
        party.receivedValue,
        party.guests,
        party.phone,
      ]
    );

    const partyId = partyResult.insertId;

    // Insert payments for this party
    for (const payment of party.payments) {
      await connection.execute(
        `INSERT INTO payments (partyId, amount, paymentDate) VALUES (?, ?, ?)`,
        [partyId, payment.amount, payment.date]
      );
    }
  }

  console.log(`✓ Successfully inserted ${partiesData.length} parties and their payments`);
} catch (error) {
  console.error("Error inserting data:", error);
  process.exit(1);
} finally {
  await connection.end();
}
