const pool = require("../config/db");

// ==============================
// Get all users (admin only)
// ==============================
exports.getUsers = async (req, res) => {
    try {
        const [users] = await pool.query(
            `
      SELECT id, name, email, phone, role, is_blocked, created_at
      FROM users
      WHERE role IN ('user','agent')
      ORDER BY created_at DESC
      `
        );

        const usersWithStatus = users.map(user => ({
            ...user,
            status: user.is_blocked ? "blocked" : "active",
        }));

        res.json(usersWithStatus);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ==============================
// Block / Unblock user (admin only)
// ==============================
exports.updateUserBlockStatus = async (req, res) => {
    try {
        const userId = req.params.id;
        const { is_blocked } = req.body; // true / false

        // Prevent self-block
        if (req.user.id === Number(userId)) {
            return res.status(400).json({ message: "Admin cannot block himself" });
        }

        // Get target user
        const [rows] = await pool.query(
            "SELECT id, role FROM users WHERE id = ?",
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        const targetUser = rows[0];

        // Prevent blocking admin accounts
        if (targetUser.role === "admin") {
            return res.status(403).json({ message: "Cannot block admin users" });
        }

        // Update block status
        await pool.query(
            "UPDATE users SET is_blocked = ? WHERE id = ?",
            [is_blocked ? 1 : 0, userId]
        );

        res.json({
            message: is_blocked
                ? "User blocked successfully"
                : "User unblocked successfully",
            status: is_blocked ? "blocked" : "active",
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
