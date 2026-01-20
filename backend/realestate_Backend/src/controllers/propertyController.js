const pool = require("../config/db")

exports.createProperty = async (req, res) => {
  try {
    const { title, description, price, location } = req.body

    const ownerType = req.user.role  // builder |agent|admin 
    const ownerId = req.user.id

    const [result] = await pool.query(

      `INSERT INTO properties
            (title, description, price, location, owner_type, owner_id, is_verified)
            VALUES (?,?,?,?,?,?, false)
            `,
      [title, description, price, location, ownerType, ownerId]

    )

    res.status(201).json({
      message: "Property created. Pending verification",
      property_id: result.insertId
    })

  } catch (err) {
    res.status(500).json({ error: err.message })

  }

}

// Public endpoint for verified properties
exports.getVerifiedProperties = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT property_id, title, price, location
             FROM properties
             WHERE is_verified = true AND status = 'active'`
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all properties for admin management (mapping active -> approved)
exports.getAllProperties = async (req, res) => {
  try {
    const [properties] = await pool.query(
      `SELECT property_id as id, title, description, price, location, 
                    owner_type, owner_id, is_verified, status, created_at
             FROM properties
             ORDER BY created_at DESC`
    )

    const mappedProperties = properties.map(p => ({
      ...p,
      status: p.status === 'active' ? 'approved' : p.status
    }))

    res.json(mappedProperties)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

// Update property status (approve/reject/block)
exports.updatePropertyStatus = async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body  // 'approved', 'rejected', 'blocked'

    // If approved, set is_verified to true and status to active
    const isVerified = status === 'approved' ? 1 : 0
    const propertyStatus = status === 'approved' ? 'active' : status

    await pool.query(
      "UPDATE properties SET is_verified = ?, status = ? WHERE property_id = ?",
      [isVerified, propertyStatus, id]
    )

    res.json({
      success: true,
      message: `Property ${status} successfully`
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

