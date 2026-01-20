const pool = require("../config/db")

// Get all builders (users with role = 'builder')
exports.getBuilders = async (req, res) => {
    try {
        const [builders] = await pool.query(
            `SELECT id, name, email, phone, kyc_status, status, is_blocked, created_at 
             FROM users 
             WHERE role = 'builder'
             ORDER BY created_at DESC`
        )

        res.json(builders)
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// Update builder status (suspend/activate)
exports.updateBuilderStatus = async (req, res) => {
    try {
        const { id } = req.params
        const { status } = req.body  // 'active', 'suspended', 'inactive'

        await pool.query(
            "UPDATE users SET status = ? WHERE id = ? AND role = 'builder'",
            [status, id]
        )

        res.json({
            success: true,
            message: `Builder status updated to ${status}`
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// Update KYC status
exports.updateKycStatus = async (req, res) => {
    try {
        const { id } = req.params
        const { kyc_status } = req.body  // 'approved', 'rejected', 'pending'

        // If KYC is approved, set status to active
        const newStatus = kyc_status === 'approved' ? 'active' : 'inactive'

        await pool.query(
            "UPDATE users SET kyc_status = ?, status = ? WHERE id = ? AND role = 'builder'",
            [kyc_status, newStatus, id]
        )

        res.json({
            success: true,
            message: `KYC ${kyc_status}`
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}
