const express = require('express');
const cors = require('cors'); // เพิ่ม require cors
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path'); // Add this line
const sharp = require('sharp'); // Add this line
const fs = require('fs').promises; // Add this line
const multer = require('multer'); // Add this line

const app = express();
app.use(express.json());

const corsOptions = {
  origin: 'http://localhost:3000' // อนุญาตเฉพาะ origin นี้
};

app.use(cors(corsOptions)); // ใช้งาน cors middleware

// Database connection details
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'test2'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to database:', err);
        return;
    }
    console.log('Connected to database!');
});

app.post('/api/register', async (req, res) => {
  const { username, password, name, email, sex, birthdate, is_admin } = req.body;

  if (!username || !password || !email) {
    return res.status(400).json({ message: 'Username, password, and email are required.' });
  }

  try {
    // ตรวจสอบ username และ email ว่าซ้ำหรือไม่
    const checkUserSql = 'SELECT * FROM account WHERE username = ? OR email = ?';
    db.query(checkUserSql, [username, email], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ message: 'Internal server error.' });
      }

      if (results.length > 0) {
        if (results.some((row) => row.username === username)) {
          return res.status(409).json({ message: 'Username already exists.' });
        }
        if (results.some((row) => row.email === email)) {
          return res.status(409).json({ message: 'Email already exists.' });
        }
      }

      // เข้ารหัส password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      // บันทึกข้อมูลลงฐานข้อมูล
      const sql = 'INSERT INTO account (username, password, name, email, sex, birthdate, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?)';
      db.query(sql, [username, hashedPassword, name, email, sex, birthdate, is_admin || 0], (err, result) => {
        if (err) {
          console.error('Database error:', err);
          return res.status(500).json({ message: 'Internal server error.' });
        }
        res.status(201).json({ message: 'User registered successfully.' });
      });
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    // Check if username and password are provided
    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }

    // Retrieve user data from the database
    db.query('SELECT * FROM account WHERE username = ?', [username], (err, results) => {
        if (err) {
            console.error('Error querying database:', err);
            return res.status(500).json({ message: 'Internal server error' });
        }

        if (results.length === 0) {
            return res.status(401).json({ message: 'Invalid username or password' });
        }

        const user = results[0];

        // Compare the entered password with the hashed password
        bcrypt.compare(password, user.password, (err, result) => {
            if (err) {
                console.error('Error comparing passwords:', err);
                return res.status(500).json({ message: 'Internal server error' });
            }

            if (!result) {
                return res.status(401).json({ message: 'Invalid username or password' });
            }

            // Create a token (if used)
            const token = jwt.sign({ userId: user.acc_id, isAdmin: user.is_admin, userName: user.username  }, 'your_secret_key'); // Replace 'your_secret_key' with your secret key
            
            const secretKey = 'your_secret_key'; // เปลี่ยนเป็น secret key ของคุณ
 
            jwt.verify(token, secretKey, (err, decoded) => {
              if (err) {
                // Token ไม่ถูกต้อง
                console.error('Invalid token:', err);
              } else {
                // Token ถูกต้อง
                console.log('Decoded token:', decoded);
                // decoded จะมีข้อมูล payload ที่อยู่ใน token เช่น userId, isAdmin, iat, exp
              }
            });
                     
            // Send the response with the token and user information
            res.json({ 
                token, 
                user: { 
                    acc_id: user.acc_id, 
                    name: user.name, 
                    email: user.email, 
                    is_admin: user.is_admin 
                } 
            });
        });
    });
});

app.get('/api/all_recipes', (req, res) => {
  const query = `
    SELECT r.recipe_id, r.name, r.is_global, r.owned, a.username, a.is_admin, COALESCE(m.status, 'Pending') AS latest_status, COUNT(ri.ingredients_id) AS ingredient_count
    FROM recipe r
    JOIN account a ON a.acc_id = r.owned
    LEFT JOIN menu_approval m ON r.recipe_id = m.recipe_id
    JOIN recipe_ingredient ri ON ri.recipe_id = r.recipe_id
    WHERE m.created_at IS NULL OR m.created_at = (
        SELECT MAX(created_at)
        FROM menu_approval
        WHERE recipe_id = r.recipe_id
    )
    GROUP BY r.recipe_id, r.name, r.is_global, r.owned, a.username, a.is_admin, m.status;
  `;

  db.execute(query, (err, results) => {
    if (err) {
      console.error('Error executing query:', err);
      res.status(500).json({ error: 'Internal Server Error' });
      return;
    }
    res.json(results);
  });
});

// หน้าค้นหาของ uesr
app.get('/api/recipes', (req, res) => {
  // รับค่า acc_id และ owned_acc_id จาก query parameters
  const acc_id = req.query.acc_id;

  // ตรวจสอบว่าได้รับค่า acc_id และ owned_acc_id หรือไม่
  if (!acc_id ) {
    return res.status(400).json({ error: 'Missing acc_id parameters' });
  }

  const query = `
    SELECT
        r.name AS recipe_name,
        CASE WHEN r.owned = ? THEN a.username ELSE 'Global' END AS is_global,
        SUM(LEAST(COALESCE(ui.total_quantity, 0) / ri.quantity, 1.0)) / COUNT(DISTINCT i.ingredients_id) AS match_score,
        r.recipe_id AS recipe_id,
        GROUP_CONCAT(i.ingredients_name ORDER BY i.ingredients_name SEPARATOR ', ') AS ingredients_names,
        COUNT(DISTINCT i.ingredients_id) AS total_ingredients,
        r.image_name AS image_name,
        GROUP_CONCAT(DISTINCT i.ingredients_id ORDER BY i.ingredients_id SEPARATOR ', ') AS ing_alias_id,
        a.username AS owned 
    FROM
        recipe r
    LEFT JOIN
        recipe_ingredient ri ON r.recipe_id = ri.recipe_id
    LEFT JOIN
        ingredients i ON ri.ingredients_id = i.ingredients_id
    LEFT JOIN
        account a ON r.owned = a.acc_id
    LEFT JOIN
        (
            SELECT
                i2.ing_alias_id,
                SUM(ui.quantity) AS total_quantity,
                ui.acc_id
            FROM
                user_ingredient ui
            LEFT JOIN
                ingredients i2 ON ui.ingredients_id = i2.ingredients_id
            WHERE
                ui.acc_id = ?
            GROUP BY
                i2.ing_alias_id, ui.acc_id
        ) AS ui ON i.ing_alias_id = ui.ing_alias_id AND ui.acc_id = 1
    WHERE
        r.is_global = 1 OR r.owned = ?
    GROUP BY
        r.recipe_id, r.name, r.image_name, r.owned, a.username
    ORDER BY
        recipe_name DESC;
  `;

  db.execute(query, [acc_id, acc_id, acc_id ], (err, results) => {
    if (err) {
      console.error('Error executing query:', err);
      res.status(500).json({ error: 'Internal Server Error' });
      return;
    }

    // จัดกลุ่มผลลัพธ์ตาม owned
    const groupedResults = {};
    results.forEach(recipe => {
      if (!groupedResults[recipe.owned]) {
        groupedResults[recipe.owned] = [];
      }
      groupedResults[recipe.owned].push(recipe);
    });

    res.json(results); 

  });
});

const upload = multer(); // Add this line

app.post('/api/add_recipe', upload.single('image'), async (req, res) => {
  const { name, description, is_global, owned, ingredients, approval, status, detail} = req.body;

  if (!name || !description || !is_global || !owned || !req.file || !ingredients) {
    console.log('Request body:', req.body); // Log the request body
    return res.status(400).json({ error: 'Missing required fields or image' });
  }

  let parsedIngredients;
  try {
    parsedIngredients = typeof ingredients === 'string' ? JSON.parse(ingredients) : ingredients;
  } catch (error) {
    console.error('Error parsing ingredients:', error);
    return res.status(400).json({ error: 'Invalid ingredients format' });
  }

  if (!Array.isArray(parsedIngredients)) {
    return res.status(400).json({ error: 'Ingredients should be an array' });
  }

  try {
    console.log('File buffer:', req.file.buffer); // Log the file buffer

    // สร้างชื่อไฟล์ใหม่เป็น timestamp.jpg
    const imageName = `${Date.now()}.jpg`;
    console.log('Image name:', imageName);
    const imageDir = path.join('E:/project/my-app/frontend/public/images'); // Update this line
    console.log('Image directory:', imageDir);
    const imagePath = path.join(imageDir, imageName);

    console.log('Image path:', imagePath);
    // Ensure the directory exists
    await fs.mkdir(imageDir, { recursive: true });

    // แปลงรูปภาพเป็น .jpg และบันทึกลงในโฟลเดอร์
    await sharp(req.file.buffer)
      .jpeg({ quality: 80 }) // ปรับคุณภาพได้ตามต้องการ
      .toFile(imagePath);

    const sql = "INSERT INTO recipe (name, description, is_global, owned, image_name) VALUES (?, ?, ?, ?, ?)";
    db.query(sql, [name, description, is_global, owned, imageName], (err, result) => {
      if (err) {
        console.error("Insert error: ", err);
        // ลบรูปภาพที่อัปโหลดหากเกิดข้อผิดพลาดในการบันทึกข้อมูล
        fs.unlink(imagePath).catch(unlinkErr => console.error("Error deleting image: ", unlinkErr));
        return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มข้อมูล" });
      }

      const recipeId = result.insertId;

      const ingredientValues = parsedIngredients.map(ingredient => [
        recipeId,
        ingredient.ingredient_id,
        ingredient.quantity
      ]);

      const ingredientSql = "INSERT INTO recipe_ingredient (recipe_id, ingredients_id, quantity ) VALUES ?";
      db.query(ingredientSql, [ingredientValues], (ingredientErr, ingredientResult) => {
        if (ingredientErr) {
          console.error("Ingredient insert error: ", ingredientErr);
          // ลบรูปภาพที่อัปโหลดหากเกิดข้อผิดพลาดในการบันทึกข้อมูล
          fs.unlink(imagePath).catch(unlinkErr => console.error("Error deleting image: ", unlinkErr));
          return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มส่วนผสม" });
        }
        console.log('recipeId1',recipeId);
        console.log("Insert Result1:", result);
        const responseData = {
          message: 'เพิ่มข้อมูลอาหารสำเร็จ',
          insertedId: recipeId,
        };
        
        
        console.log('Response data:', responseData); 

         if (approval === '1') {
          const approvalSql = "INSERT INTO menu_approval (status, detail, recipe_id, acc_id) VALUES (?, ?, ?, ?)";
          db.query(approvalSql, [status, detail, recipeId, owned], (approvalErr, approvalResult) => {
            if (approvalErr) {
              console.error("Approval insert error: ", approvalErr);
              return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มข้อมูลอนุมัติ" });
            }
            console.log('Approval Inserted ID:', approvalResult.insertId);
            res.status(201).json(responseData);
          });
        } else {
          res.status(201).json(responseData);
        }
      });
    });
  } catch (error) {
    console.log("Insert Result2:", result);
    console.error("Image processing error: ", error);
    return res.status(500).json({ message: "เกิดข้อผิดพลาดในการประมวลผลรูปภาพ" });
  }
});

app.put('/api/edit_recipe', upload.single('image'), async (req, res) => {
  const { recipe_id, name, description, is_global, owned, ingredients } = req.body;

  if (!recipe_id || !name || !description || !is_global || !owned || !ingredients) {
    console.log('Request body:', req.body); // Log the request body
    return res.status(400).json({ error: 'Missing required fields' });
  }

  let parsedIngredients;
  try {
    parsedIngredients = typeof ingredients === 'string' ? JSON.parse(ingredients) : ingredients;
  } catch (error) {
    console.error('Error parsing ingredients:', error);
    return res.status(400).json({ error: 'Invalid ingredients format' });
  }

  if (!Array.isArray(parsedIngredients)) {
    return res.status(400).json({ error: 'Ingredients should be an array' });
  }

  try {
    let imageName = null;
    if (req.file) {
      // สร้างชื่อไฟล์ใหม่เป็น timestamp.jpg
      imageName = `${Date.now()}.jpg`;
      console.log('Image name:', imageName);
      const imageDir = path.join('E:/project/my-app/frontend/public/images'); // Update this line
      console.log('Image directory:', imageDir);
      const imagePath = path.join(imageDir, imageName);

      console.log('Image path:', imagePath);
      // Ensure the directory exists
      await fs.mkdir(imageDir, { recursive: true });

      // แปลงรูปภาพเป็น .jpg และบันทึกลงในโฟลเดอร์
      await sharp(req.file.buffer)
        .jpeg({ quality: 80 }) // ปรับคุณภาพได้ตามต้องการ
        .toFile(imagePath);
    }

    let sql;
    let params;

    if (imageName) {
      sql = "UPDATE recipe SET name = ?, description = ?, is_global = ?, owned = ?, image_name = ? WHERE recipe_id = ?";
      params = [name, description, is_global, owned, imageName, recipe_id];
    } else {
      sql = "UPDATE recipe SET name = ?, description = ?, is_global = ?, owned = ? WHERE recipe_id = ?";
      params = [name, description, is_global, owned, recipe_id];
    }

    db.query(sql, params, (err, result) => {
      if (err) {
        console.error("Update error: ", err);
        // ลบรูปภาพที่อัปโหลดหากเกิดข้อผิดพลาดในการบันทึกข้อมูล
        if (imageName) {
          const imageDir = path.join('E:/project/my-app/frontend/public/images'); // Update this line
          const imagePath = path.join(imageDir, imageName);
          fs.unlink(imagePath).catch(unlinkErr => console.error("Error deleting image: ", unlinkErr));
        }
        return res.status(500).json({ message: "เกิดข้อผิดพลาดในการแก้ไขข้อมูล" });
      }

      // ลบ ingredients เก่า
      const deleteIngredientSql = "DELETE FROM recipe_ingredient WHERE recipe_id = ?";
      db.query(deleteIngredientSql, [recipe_id], (deleteIngredientErr, deleteIngredientResult) => {
        if (deleteIngredientErr) {
          console.error("Ingredient delete error: ", deleteIngredientErr);
          return res.status(500).json({ message: "เกิดข้อผิดพลาดในการลบส่วนผสมเก่า" });
        }

        const ingredientValues = parsedIngredients.map(ingredient => [
          ingredient.ingredient_id,
          ingredient.quantity,
          recipe_id
        ]);

        const ingredientSql = "INSERT INTO recipe_ingredient (ingredients_id, quantity, recipe_id) VALUES ?";
        db.query(ingredientSql, [ingredientValues], (ingredientErr, ingredientResult) => {
          if (ingredientErr) {
            console.error("Ingredient insert error: ", ingredientErr);
            // ลบรูปภาพที่อัปโหลดหากเกิดข้อผิดพลาดในการบันทึกข้อมูล
            if (imageName) {
              const imageDir = path.join('E:/project/my-app/frontend/public/images'); // Update this line
              const imagePath = path.join(imageDir, imageName);
              fs.unlink(imagePath).catch(unlinkErr => console.error("Error deleting image: ", unlinkErr));
            }
            return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มส่วนผสม" });
          }
          res.status(200).json({ message: "แก้ไขข้อมูลสำเร็จ", affectedRows: result.affectedRows });
        });
      });
    });
  } catch (error) {
    console.error("Image processing error: ", error);
    return res.status(500).json({ message: "เกิดข้อผิดพลาดในการประมวลผลรูปภาพ" });
  }
});

app.post('/api/add_recipe_approval', async (req, res) => {
  const { status, detail, recipe_id, acc_id } = req.body;
  console.log('req.body approval', req.body);

  const sql = "INSERT INTO menu_approval (status, detail, recipe_id, acc_id) VALUES (?, ?, ?, ?)";
  db.query(sql, [status, detail, recipe_id, acc_id], (err, result) => {
    if (err) {
      console.error("Insert error: ", err);
      return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มข้อมูล" });
    }

    if (status === 'ยกเลิกการเผยแพร่') {
      db.query("UPDATE recipe SET is_global = 0 WHERE recipe_id = ?", [recipe_id], (updateErr, updateResult) => {
        if (updateErr) {
          console.error("Update error: ", updateErr);
          return res.status(500).json({ message: "เกิดข้อผิดพลาดในการอัปเดตข้อมูลสูตรอาหาร" });
        }
        res.status(201).json({ message: "เพิ่มข้อมูลอนุมัติสำเร็จและยกเลิกการเผยแพร่สูตรอาหาร", insertedId: result.insertId });
      });
    } else {
      res.status(201).json({ message: "เพิ่มข้อมูลอนุมัติสำเร็จ", insertedId: result.insertId });
    }
  });
});

app.post('/api/add_recipe_approval_admin', async (req, res) => {
  const { status, detail, recipe_id, acc_id, is_global } = req.body;

  if (!status || !recipe_id || !acc_id ) {
    return res.status(400).json({ message: "กรุณากรอกข้อมูลให้ครบถ้วน" });
  }

  db.query("INSERT INTO menu_approval (status, detail, recipe_id, acc_id) VALUES (?, ?, ?, ?)", [status, detail, recipe_id, acc_id], (err, result) => {
    if (err) {
      console.error("Insert error: ", err);
      return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มข้อมูล" });
    }
    db.query("UPDATE recipe SET is_global=? WHERE recipe_id = ?", [is_global, recipe_id], (updateErr, updateResult) => {
      if (updateErr) {
        console.error("Update error: ", updateErr);
        return res.status(500).json({ message: "เกิดข้อผิดพลาดในการแก้ไขข้อมูล is_global" });
      }
      res.status(201).json({ message: "เพิ่มข้อมูลสำเร็จ", insertedId: result.insertId });
    });
  });
});

app.delete("/api/delete_recipe", (req, res) => {
  const { recipe_id } = req.body;

  if (!recipe_id) {
    return res.status(400).json({ message: "กรุณาระบุ recipe_id" });
  }

  // เริ่ม transaction
  db.query('START TRANSACTION', (err) => {
    if (err) {
      console.error("Transaction start error: ", err);
      return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเริ่ม transaction" });
    }

    // ลบข้อมูลจาก menu_approval
    db.query("DELETE FROM menu_approval WHERE recipe_id = ?", [recipe_id], (err, menuApprovalResult) => {
      if (err) {
        console.error("Delete menu_approval error: ", err);
        db.query('ROLLBACK', () => res.status(500).json({ message: "เกิดข้อผิดพลาดในการลบข้อมูล menu_approval" }));
        return;
      }

      // ลบข้อมูลจาก recipe_ingredient
      db.query("DELETE FROM recipe_ingredient WHERE recipe_id = ?", [recipe_id], (err, recipeIngredientResult) => {
        if (err) {
          console.error("Delete recipe_ingredient error: ", err);
          db.query('ROLLBACK', () => res.status(500).json({ message: "เกิดข้อผิดพลาดในการลบข้อมูล recipe_ingredient" }));
          return;
        }

        // ลบข้อมูลจาก recipe
        db.query("DELETE FROM recipe WHERE recipe_id = ?", [recipe_id], (err, recipeResult) => {
          if (err) {
            console.error("Delete recipe error: ", err);
            db.query('ROLLBACK', () => res.status(500).json({ message: "เกิดข้อผิดพลาดในการลบข้อมูล recipe" }));
            return;
          }

          if (recipeResult.affectedRows === 0) {
            db.query('ROLLBACK', () => res.status(404).json({ message: "ไม่พบข้อมูล recipe ที่ต้องการลบ" }));
            return;
          }

          // commit transaction
          db.query('COMMIT', (err) => {
            if (err) {
              console.error("Transaction commit error: ", err);
              return res.status(500).json({ message: "เกิดข้อผิดพลาดในการ commit transaction" });
            }
            res.status(200).json({ message: "ลบข้อมูลสำเร็จ", affectedRows: recipeResult.affectedRows });
          });
        });
      });
    });
  });
});

app.post('/api/add_user_recipe', async (req, res) => {
  const { name, description, is_global, owned, image_name } = req.body;

  if (!name || !description || !is_global || !owned || !image_name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const sql =
    "INSERT INTO recipe (name, description, is_global, owned, image_name) VALUES (?, ?, ?, ?, ?)";
  db.query(sql, [name, description, is_global, owned, image_name ], (err, result) => {
    if (err) {
      console.error("Insert error: ", err);
      return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มข้อมูล" });
    }
    res.status(201).json({ message: "เพิ่มข้อมูลสำเร็จ", insertedId: result.insertId });
  });
});



app.get('/api/user_ingredient', (req, res) => {
  // รับค่า acc_id และ owned_acc_id จาก query parameters
  const acc_id = req.query.acc_id;

  // ตรวจสอบว่าได้รับค่า acc_id และ owned_acc_id หรือไม่
  if (!acc_id) {
    return res.status(400).json({ error: 'Missing acc_id or owned_acc_id parameters' });
  }

  const query = `
    SELECT i.ingredients_id, i.ingredients_name, ui.quantity, i.unit, i.ing_alias_id  
    FROM user_ingredient ui 
    JOIN ingredients i ON ui.ingredients_id = i.ingredients_id  
    WHERE ui.acc_id = ?;
  `;

  db.execute(query, [acc_id], (err, results) => {
    if (err) {
      console.error('Error executing query:', err);
      res.status(500).json({ error: 'Internal Server Error' });
      return;
    }

    res.json(results); 
  });
});

app.get('/api/all_ingredient', (req, res) => {
  const query = `
    SELECT i.ingredients_id, i.ingredients_name, i.unit, i.ing_alias_id, a.username FROM ingredients i JOIN account a ON a.acc_id = i.acc_id;
  `;

  db.execute(query, (err, results) => { // Use db.execute for prepared statements
    if (err) {
      console.error('Error executing query:', err);
      res.status(500).json({ error: 'Internal Server Error' }); // Send a 500 status code
      return;
    }
    res.json(results);  // Send the results as JSON
  });
});

app.post('/api/add_user_ingredient', async (req, res) => {
  const { quantity, ingredients_id, acc_id } = req.body;

  if (!quantity || !ingredients_id || !acc_id) {
    return res.status(400).json({ message: "กรุณากรอกข้อมูลให้ครบถ้วน" });
  }

  const sql =
    "INSERT INTO user_ingredient (quantity, ingredients_id, acc_id) VALUES (?, ?, ?)";
  db.query(sql, [quantity, ingredients_id, acc_id], (err, result) => {
    if (err) {
      console.error("Insert error: ", err);
      return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มข้อมูล" });
    }
    res.status(201).json({ message: "เพิ่มข้อมูลสำเร็จ", insertedId: result.insertId });
  });
});

// API สำหรับลบข้อมูลใน `user_ingredient`
app.delete("/api/delete_user_ingredient", (req, res) => {
  const { acc_id, ingredients_id } = req.body;

  if (!acc_id || !ingredients_id) {
    return res.status(400).json({ message: "กรุณาระบุ acc_id และ ingredients_id" });
  }

  const sql = "DELETE FROM user_ingredient WHERE acc_id = ? AND ingredients_id = ?";
  db.query(sql, [acc_id, ingredients_id], (err, result) => {
    if (err) {
      console.error("Delete error: ", err);
      return res.status(500).json({ message: "เกิดข้อผิดพลาดในการลบข้อมูล" });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "ไม่พบข้อมูลที่ต้องการลบ" });
    }

    res.status(200).json({ message: "ลบข้อมูลสำเร็จ", affectedRows: result.affectedRows });
  });
});

app.put('/api/update_user_ingredient', (req, res) => {
  const { quantity, ingredients_id, acc_id } = req.body;

  const sql = 'UPDATE user_ingredient SET quantity = ? WHERE ingredients_id = ? AND acc_id = ?';
  db.query(sql, [quantity, ingredients_id, acc_id], (err, results) => {
    if (err) {
      console.error('Error updating data:', err);
      res.status(500).json({ error: 'Failed to update data' });
      return;
    }

    if (results.affectedRows === 0) {
      res.status(404).json({ message: 'Data not found' });
      return;
    }

    res.json({ message: 'Data updated successfully' });
  });
});

app.get('/api/detail_recipes', (req, res) => {
  // รับค่า acc_id และ owned_acc_id จาก query parameters
  const recipe_id = req.query.id;

  // ตรวจสอบว่าได้รับค่า acc_id และ owned_acc_id หรือไม่
  if (!recipe_id) {
    return res.status(400).json({ error: 'Missing recipe_id parameters' });
  }

  const query = `
  SELECT r.recipe_id, r.name, r.description, r.is_global, r.created_at, r.owned, r.image_name, a.username, a.is_admin 
    FROM recipe r JOIN account a ON a.acc_id = r.owned WHERE recipe_id = ?;
  `;

  db.execute(query, [recipe_id], (err, results) => {
    if (err) {
      console.error('Error executing query:', err);
      res.status(500).json({ error: 'Internal Server Error' });
      return;
    }

    res.json(results); 
  });
});

app.get('/api/detail_recipes_ingredient', (req, res) => {
  // รับค่า acc_id และ owned_acc_id จาก query parameters
  const recipe_id = req.query.id;

  // ตรวจสอบว่าได้รับค่า acc_id และ owned_acc_id หรือไม่
  if (!recipe_id) {
    return res.status(400).json({ error: 'Missing recipe_id parameters' });
  }

  const query = `
    SELECT i.ingredients_name AS ingredient_name, 
       ri.quantity, 
       i.unit
    FROM recipe_ingredient ri
    JOIN ingredients i ON ri.ingredients_id  = i.ingredients_id 
    WHERE ri.recipe_id = ?;
  `;

  db.execute(query, [recipe_id], (err, results) => {
    if (err) {
      console.error('Error executing query:', err);
      res.status(500).json({ error: 'Internal Server Error' });
      return;
    }

    res.json(results); 
  });
});

app.get('/api/detail_recipes_approval', (req, res) => {
  // รับค่า acc_id และ owned_acc_id จาก query parameters
  const recipe_id = req.query.id;

  // ตรวจสอบว่าได้รับค่า acc_id และ owned_acc_id หรือไม่
  if (!recipe_id) {
    return res.status(400).json({ error: 'Missing recipe_id parameters' });
  }

  const query = `
    SELECT *  
    FROM menu_approval  
    WHERE recipe_id = ?  
    ORDER BY created_at DESC;
  `;

  db.execute(query, [recipe_id], (err, results) => {
    if (err) {
      console.error('Error executing query:', err);
      res.status(500).json({ error: 'Internal Server Error' });
      return;
    }

    res.json(results); 
  });
});

app.post('/api/add_ingredients', async (req, res) => {
  const { ingredients_name, unit, acc_id, ing_alias_id } = req.body;

  if (!ingredients_name || !unit || !acc_id) {
    return res.status(400).json({ error: 'Ingredients name, unit, and acc_id are required' });
  }

  try {
    let sql;
    let params;

    if (ing_alias_id) {
      // เพิ่มส่วนผสม alias
      sql = "INSERT INTO ingredients(ingredients_name, unit, ing_alias_id, acc_id) VALUES (?, ?, ?, ?)";
      params = [ingredients_name, unit, ing_alias_id, acc_id];
    } else {
      // เพิ่มส่วนผสมหลัก
      sql = "INSERT INTO ingredients(ingredients_name, unit, acc_id) VALUES (?, ?, ?)";
      params = [ingredients_name, unit, acc_id];
    }

    db.query(sql, params, (err, result) => {
      if (err) {
        console.error("Insert error: ", err);
        return res.status(500).json({ message: "เกิดข้อผิดพลาดในการเพิ่มข้อมูล" });
      }

      const insertedId = result.insertId;

      if (!ing_alias_id) {
        // ถ้าเป็นส่วนผสมหลัก ให้ update ing_alias_id
        const updateSql = "UPDATE ingredients SET ing_alias_id = ? WHERE ingredients_id = ?";
        db.query(updateSql, [insertedId, insertedId], (updateErr, updateResult) => {
          if (updateErr) {
            console.error("Update error: ", updateErr);
            return res.status(500).json({ message: "เกิดข้อผิดพลาดในการแก้ไขข้อมูล ing_alias_id" });
          }

          res.status(201).json({
            message: 'Ingredient added successfully',
            ingredients_id: insertedId,
            ingredients_name: ingredients_name,
            unit: unit,
            acc_id: acc_id,
            ing_alias_id: insertedId,
          });
        });
      } else {
        // ถ้าเป็นส่วนผสม alias
        res.status(201).json({ message: "เพิ่มข้อมูลสำเร็จ", insertedId: insertedId });
      }
    });
  } catch (error) {
    console.error('Error adding ingredient:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete("/api/delete_ingredients", (req, res) => {
  const { ingredients_id } = req.body;

  if (!ingredients_id) {
    return res.status(400).json({ message: "กรุณาระบุ ingredients_id" });
  }

  const sql = "DELETE FROM ingredients WHERE ingredients_id = ?";
  db.query(sql, [ingredients_id], (err, result) => {
    if (err) {
      console.error("Delete error: ", err);
      return res.status(500).json({ message: "เกิดข้อผิดพลาดในการลบข้อมูล" });
    }
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "ไม่พบข้อมูลที่ต้องการลบ" });
    }

    res.status(200).json({ message: "ลบข้อมูลสำเร็จ", affectedRows: result.affectedRows });
  });
});

app.put('/api/update_ingredient', (req, res) => {
  const { ingredients_name, unit, ing_alias_id, ingredients_id } = req.body;

  if (!ingredients_id || !ingredients_name || !unit) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const sql = 'UPDATE ingredients SET ingredients_name=?, unit=?, ing_alias_id=? WHERE ingredients_id = ?';
  db.query(sql, [ingredients_name, unit, ing_alias_id, ingredients_id], (err, results) => {
    if (err) {
      console.error('Error updating data:', err);
      return res.status(500).json({ error: 'Failed to update data' });
    }

    console.log("Update Results:", results); // Add this line

    if (results.affectedRows === 0) {
      return res.status(404).json({ message: 'Data not found' });
    }

    res.json({ message: 'Data updated successfully' });
  });
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

