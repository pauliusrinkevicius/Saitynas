const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const pool = require('./db');

const SALT_ROUNDS = 12;
const INITIALIZATION_LOCK = 781245903;
const readSql = (filename) =>
    fs.readFileSync(path.join(__dirname, '../../database', filename), 'utf8');

const getSeedPassword = (environmentKey) => {
    const configuredPassword = process.env[environmentKey];
    const password = configuredPassword || crypto.randomBytes(32).toString('base64url');

    if (Buffer.byteLength(password, 'utf8') < 12 || Buffer.byteLength(password, 'utf8') > 72) {
        throw new Error(`${environmentKey} turi būti 12–72 baitų ilgio`);
    }

    return password;
};

const initializeDatabase = async () => {
    const client = await pool.connect();
    let lockAcquired = false;

    try {
        await client.query('SELECT pg_advisory_lock($1)', [INITIALIZATION_LOCK]);
        lockAcquired = true;

        const tableCheck = await client.query(
            "SELECT to_regclass('public.apklausa') IS NOT NULL AS has_surveys"
        );
        const creatorHash = await bcrypt.hash(
            getSeedPassword('DEMO_CREATOR_PASSWORD'),
            SALT_ROUNDS
        );
        const respondentHash = await bcrypt.hash(
            getSeedPassword('DEMO_RESPONDENT_PASSWORD'),
            SALT_ROUNDS
        );
        const respondent2Hash = await bcrypt.hash(
            getSeedPassword('DEMO_RESPONDENT_2_PASSWORD'),
            SALT_ROUNDS
        );
        const respondent3Hash = await bcrypt.hash(
            getSeedPassword('DEMO_RESPONDENT_3_PASSWORD'),
            SALT_ROUNDS
        );
        const adminPassword = process.env.ADMIN_PASSWORD;
        const adminHash = adminPassword
            ? await bcrypt.hash(getSeedPassword('ADMIN_PASSWORD'), SALT_ROUNDS)
            : null;

        await client.query(
            "SELECT set_config('app.demo_creator_hash', $1, false), " +
            "set_config('app.demo_respondent_hash', $2, false), " +
            "set_config('app.demo_admin_hash', $3, false), " +
            "set_config('app.demo_respondent_2_hash', $4, false), " +
            "set_config('app.demo_respondent_3_hash', $5, false)",
            [creatorHash, respondentHash, adminHash, respondent2Hash, respondent3Hash]
        );

        if (tableCheck.rows[0].has_surveys) {
            await client.query(readSql('auth_migration.sql'));
            await client.query(readSql('schema.sql'));
        } else {
            await client.query(readSql('schema.sql'));
            await client.query(readSql('auth_migration.sql'));
        }

        await client.query(readSql('seed.sql'));
        console.log('Database schema, authentication migration, and demo data are ready.');
    } catch (error) {
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            console.error('Could not roll back database initialization:', rollbackError.message);
        }
        throw error;
    } finally {
        if (lockAcquired) {
            try {
                await client.query('SELECT pg_advisory_unlock($1)', [INITIALIZATION_LOCK]);
            } catch (error) {
                console.error('Could not release database initialization lock:', error.message);
            }
        }
        client.release();
    }
};

module.exports = initializeDatabase;
