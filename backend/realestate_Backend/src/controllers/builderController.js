const pool = require("../config/db");

/**
 * ==============================
 * GET ALL BUILDERS (ADMIN ONLY)
 * ==============================
 * - Joins users + builders
 * - Shows KYC status + block status
 */
exports.getBuilders = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        u.id AS user_id,
        u.name,
        u.email,
        u.phone,
        u.is_blocked,
        b.id AS builder_id,
        b.company_name,
        b.gst_or_pan,
        b.verification_status,
        b.address,
        b.created_at
      FROM users u
      INNER JOIN builders b ON u.id = b.user_id
      WHERE u.role = 'builder'
      ORDER BY b.created_at DESC
    `);

    res.json(
      rows.map(b => ({
        ...b,
        status: b.is_blocked ? "blocked" : "active",
      }))
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * ==============================
 * APPROVE BUILDER KYC
 * ==============================
 */
exports.approveBuilderKyc = async (req, res) => {
  try {
    const { builderId } = req.params;

    await pool.query(
      "UPDATE builders SET verification_status = 'approved' WHERE id = ?",
      [builderId]
    );

    res.json({ message: "Builder KYC approved" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * ==============================
 * REJECT BUILDER KYC
 * ==============================
 */
exports.rejectBuilderKyc = async (req, res) => {
  try {
    const { builderId } = req.params;

    await pool.query(
      "UPDATE builders SET verification_status = 'rejected' WHERE id = ?",
      [builderId]
    );

    res.json({ message: "Builder KYC rejected" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * ==============================
 * BLOCK BUILDER (USER ACCOUNT)
 * ==============================
 */
exports.blockBuilder = async (req, res) => {
  try {
    const { userId } = req.params;

    await pool.query(
      "UPDATE users SET is_blocked = 1 WHERE id = ? AND role = 'builder'",
      [userId]
    );

    res.json({ message: "Builder blocked" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * ==============================
 * UNBLOCK BUILDER (USER ACCOUNT)
 * ==============================
 */
exports.unblockBuilder = async (req, res) => {
  try {
    const { userId } = req.params;

    await pool.query(
      "UPDATE users SET is_blocked = 0 WHERE id = ? AND role = 'builder'",
      [userId]
    );

    res.json({ message: "Builder unblocked" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
