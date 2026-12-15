import sqlite3 from 'sqlite3';
import { UserInfo } from './simulator';

const db = new sqlite3.Database('fagaaru.db');

export const initDb = () => {
    db.serialize(() => {
        db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT NOT NULL UNIQUE,
                age INTEGER,
                region TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        db.run(`
            CREATE TABLE IF NOT EXISTS medical_profiles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_phone TEXT NOT NULL UNIQUE,
                gender TEXT,
                blood_type TEXT,
                allergies TEXT,
                antecedents TEXT,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_phone) REFERENCES users(phone)
            )
        `);
    });
};

export const saveUser = (user: UserInfo): Promise<void> => {
    return new Promise((resolve, reject) => {
        const { name, phone, age, region } = user;
        db.run(`
            INSERT INTO users (name, phone, age, region)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(phone) DO UPDATE SET
                name = excluded.name,
                age = excluded.age,
                region = excluded.region
        `, [name, phone, age, region], (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
};

export const getUserByPhone = (phone: string): Promise<UserInfo | null> => {
    return new Promise((resolve, reject) => {
        db.get(`SELECT name, phone, age, region FROM users WHERE phone = ?`, [phone], (err, row: any) => {
            if (err) reject(err);
            else if (row) resolve(row as UserInfo);
            else resolve(null);
        });
    });
};

export type MedicalProfile = {
    user_phone: string;
    gender?: string;
    blood_type?: string;
    allergies?: string[];
    antecedents?: string[];
};

export const saveMedicalProfile = (profile: MedicalProfile): Promise<void> => {
    return new Promise((resolve, reject) => {
        const { user_phone, gender, blood_type, allergies, antecedents } = profile;
        const allergiesJson = JSON.stringify(allergies || []);
        const antecedentsJson = JSON.stringify(antecedents || []);

        db.run(`
            INSERT INTO medical_profiles (user_phone, gender, blood_type, allergies, antecedents, updated_at)
            VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(user_phone) DO UPDATE SET
                gender = excluded.gender,
                blood_type = excluded.blood_type,
                allergies = excluded.allergies,
                antecedents = excluded.antecedents,
                updated_at = CURRENT_TIMESTAMP
        `, [user_phone, gender, blood_type, allergiesJson, antecedentsJson], (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
};

export const getMedicalProfile = (phone: string): Promise<MedicalProfile | null> => {
    return new Promise((resolve, reject) => {
        db.get(`SELECT user_phone, gender, blood_type, allergies, antecedents FROM medical_profiles WHERE user_phone = ?`, [phone], (err, row: any) => {
            if (err) reject(err);
            else if (row) {
                resolve({
                    user_phone: row.user_phone,
                    gender: row.gender,
                    blood_type: row.blood_type,
                    allergies: row.allergies ? JSON.parse(row.allergies) : [],
                    antecedents: row.antecedents ? JSON.parse(row.antecedents) : [],
                });
            } else resolve(null);
        });
    });
};
