-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Feb 28, 2025 at 07:29 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `test2`
--

-- --------------------------------------------------------

--
-- Table structure for table `account`
--

CREATE TABLE `account` (
  `acc_id` int(11) NOT NULL,
  `username` varchar(50) DEFAULT NULL,
  `password` varchar(250) DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `sex` enum('ผู้ชาย','ผู้หญิง','ไม่ระบุ') DEFAULT NULL,
  `is_admin` tinyint(1) DEFAULT NULL,
  `birthdate` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `account`
--

INSERT INTO `account` (`acc_id`, `username`, `password`, `name`, `email`, `sex`, `is_admin`, `birthdate`) VALUES
(1, 'user1', '$2b$10$6jxjm7gqQACwZncZMBBbd.Tkwkl8hhFbPa0LB/duVdxe/4thGCarO', 'สมชาย ใจดี', 'somchai@email.com', 'ผู้ชาย', 0, '1990-01-01'),
(2, 'user2', '$2b$10$MVyucFDU5bcC7qyLDjlPIO2LaSNORj68fxlkWx0ysZWQ0yPqh.8w.', 'สมหญิง เก่งมาก', 'somying@email.com', 'ผู้หญิง', 0, '1995-05-15'),
(3, 'admin1', '$2b$10$haVR9gzwNvnxim88Jw99oOianWR8xvyvsHAeqANknykEAXWjRvo/i', 'แอดมิน หนึ่ง', 'admin1@email.com', 'ผู้ชาย', 1, '1988-12-20'),
(4, 'user3', '$2b$10$npwsF1LyqkUeaIq6nwkJGOSGhyV1R7hQH42oLeMAxAO10l/DSMvc.', 'ธิดา สวย', 'thida@email.com', 'ผู้หญิง', 0, '2000-03-10'),
(5, 'user4', '$2b$10$Qrdfv2nohDRLLZ4GfCmQ.uvBJU9CX3FAEPYolghuWOfWbFrwbrk9.', 'ชาตรี มีชัย', 'chatri@email.com', 'ผู้ชาย', 0, '1992-07-25'),
(6, 'user5', '$2b$10$8JVXGgqCnZyPeYY8FQBKJONgocWhxRWZYiA131I2hYslLsui8k6lC', 'พัชรา น่ารัก', 'patchara@email.com', 'ผู้หญิง', 0, '1997-11-05'),
(7, 'user6', '$2b$10$62S4LJtU1hPFMJC/ydfKnOheW6qwjN4tRj1mTHyWoiAjd7lPFTpCK', 'สมปอง กล้าหาญ', 'sompong@email.com', 'ผู้ชาย', 0, '1993-09-18'),
(8, 'user7', '$2b$10$1z5wbzFERG3N2v9bWBXFKu8t5bf43ygcIcRr6yMYz0J8QtFsvroPi', 'นารี อ่อนโยน', 'naree@email.com', 'ผู้หญิง', 0, '1999-04-02'),
(9, 'user8', '$2b$10$l97BS0Xn5KJCPX6g9Nqgxu.7psCfjERSo3WhcYMBu46MlI2xfIFae', 'วิชัย ใจเย็น', 'wichai@email.com', 'ผู้ชาย', 0, '1996-06-12'),
(10, 'user9', '$2b$10$ulvEbGGx.ZqFlqsTDEHlf.KsEdAeislzZgx/R..1Uxql0I0HqzJwq', 'สุดา เฉลียวฉลาด', 'suda@email.com', 'ผู้หญิง', 0, '1991-02-28'),
(11, 'A', '$2b$10$OyyB86SylXHhpKc57pipQOIqKjFKWpLWPbND4p8.mn8CJhRBwkd6u', 'AAA', 'AAA@gmail.com', 'ผู้ชาย', 1, '2002-05-10'),
(12, 'www', '$2b$10$S16nBhU6arZA5Oc1MknsZuPcn/YpPJFXR19u4pDvyFsyTLfk3g/za', 'warawut', 'warawut@gmail.com', '', 0, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `ingredients`
--

CREATE TABLE `ingredients` (
  `ingredients_id` int(11) NOT NULL,
  `ingredients_name` varchar(100) DEFAULT NULL,
  `unit` varchar(50) DEFAULT NULL,
  `ing_alias_id` int(11) DEFAULT NULL,
  `acc_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `ingredients`
--

INSERT INTO `ingredients` (`ingredients_id`, `ingredients_name`, `unit`, `ing_alias_id`, `acc_id`) VALUES
(1, 'กุ้ง', 'ตัว', 1, 3),
(2, 'ตะไคร้', 'ต้น', 2, 3),
(3, 'รากผักชี', 'ราก', 3, 3),
(4, 'เห็ดฟาง', 'กรัม', 4, 3),
(5, 'ข่า', 'แง่ง', 5, 3),
(6, 'ใบมะกรูด', 'ใบ', 6, 3),
(7, 'น้ำพริกเผา', 'ช้อนโต๊ะ', 7, 3),
(8, 'พริกขี้หนู', 'เม็ด', 8, 3),
(9, 'ผักชี', 'ต้น', 3, 3),
(10, 'มะละกอ', 'ลูก', 10, 3),
(11, 'มะเขือเทศ', 'ลูก', 11, 3),
(12, 'มะกอก', 'ลูก', 12, 3),
(13, 'น้ำปลาร้า', 'ช้อนโต๊ะ', 13, 3),
(14, 'ผงชูรส', 'ช้อนชา', 14, 3),
(15, 'เมล็ดกระถิน', 'ช้อนโต๊ะ', 15, 3),
(16, 'แคบหมู', 'กรัม', 16, 3),
(17, 'ผักบุ้ง', 'กำ', 17, 3),
(18, 'เส้นผัดไทย', 'กรัม', 18, 3),
(19, 'น้ำตาลมะพร้าว', 'กรัม', 19, 3),
(20, 'มะขามเปียก', 'ช้อนโต๊ะ', 20, 3),
(21, 'มันกุ้ง', 'ช้อนโต๊ะ', 21, 3),
(22, 'หอมแดง', 'หัว', 22, 3),
(23, 'ไชโป๊', 'กรัม', 23, 3),
(24, 'เต้าหู้', 'แผ่น', 24, 3),
(25, 'ถั่วงอก', 'กรัม', 25, 3),
(26, 'ใบกุ้ยช่าย', 'กรัม', 26, 3),
(27, 'ไข่เป็ด', 'ฟอง', 27, 3),
(28, 'กะทิ', 'มิลลิลิตร', 28, 2),
(29, 'พริกแกงเขียวหวาน', 'ช้อนโต๊ะ', 29, 3),
(30, 'มะเขือพวง', 'กรัม', 30, 3),
(31, 'มะเขือเปราะ', 'ลูก', 31, 3),
(32, 'พริกชี้ฟ้าแดง', 'เม็ด', 32, 3),
(33, 'ใบโหระพา', 'กรัม', 33, 3),
(34, 'หมูสับ', 'กรัม', 34, 3),
(35, 'พริกป่น', 'ช้อนชา', 35, 3),
(36, 'ข้าวคั่ว', 'ช้อนโต๊ะ', 36, 3),
(37, 'ต้นหอม', 'ต้น', 37, 3),
(38, 'ใบสะระแหน่', 'กรัม', 38, 3),
(39, 'ปลาทู', 'ตัว', 39, 3),
(40, 'พริก', 'เม็ด', 40, 3),
(41, 'น้ำตาลปี๊บ', 'กรัม', 41, 3),
(42, 'กะหล่ำปลี', 'หัว', 42, 3),
(43, 'แตงกวา', 'ลูก', 43, 3),
(44, 'ปีกไก่', 'ปีก', 44, 3),
(45, 'แป้งทอดกรอบ', 'กรัม', 45, 3),
(46, 'ผักรวม', 'กรัม', 46, 3),
(47, 'หมู', 'กรัม', 47, 3),
(48, 'ซอสหอยนางรม', 'ช้อนโต๊ะ', 48, 3),
(49, 'ไก่', 'กรัม', 49, 3),
(50, 'น้ำตาลกรวด', 'กรัม', 50, 3),
(51, 'ฟัก', 'กรัม', 51, 3),
(52, 'ข้าวสาร', 'กรัม', 52, 3);

-- --------------------------------------------------------

--
-- Table structure for table `menu_approval`
--

CREATE TABLE `menu_approval` (
  `approval_id` int(11) NOT NULL,
  `status` enum('ถอนอนุมัติ','รออนุมัติ','อนุมัติ','ไม่อนุมัติ','ยกเลิกการเผยแพร่','ยกเลิกการขออนุมัติ') DEFAULT NULL,
  `detail` varchar(500) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `recipe_id` int(11) DEFAULT NULL,
  `acc_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `menu_approval`
--

INSERT INTO `menu_approval` (`approval_id`, `status`, `detail`, `created_at`, `recipe_id`, `acc_id`) VALUES
(1, 'รออนุมัติ', '', '2025-02-19 08:04:48', 1, 1),
(2, 'อนุมัติ', '', '2025-02-19 08:05:38', 1, 3),
(3, 'รออนุมัติ', '', '2025-02-19 08:06:02', 7, 1),
(4, 'รออนุมัติ', '', '2025-02-19 08:06:23', 3, 1),
(5, 'ไม่อนุมัติ', 'รายละเอียดไม่ครบถ้วน', '2025-02-19 08:06:55', 3, 3),
(6, 'รออนุมัติ', '', '2025-02-19 08:07:13', 10, 2),
(7, 'รออนุมัติ', '', '2025-02-19 08:07:30', 5, 1),
(8, 'อนุมัติ', '', '2025-02-19 08:08:08', 5, 3),
(9, 'ยกเลิกการเผยแพร่', '', '2025-02-19 08:08:39', 5, 1),
(10, 'อนุมัติ', '', '2025-02-19 08:09:18', 10, 3),
(11, 'รออนุมัติ', '', '2025-02-19 08:09:37', 3, 1),
(12, 'อนุมัติ', '', '2025-02-19 08:09:54', 3, 3),
(13, 'ไม่อนุมัติ', 'วัตถุดิบไม่ตรงกับชื่อเมนูอาหาร', '2025-02-19 08:10:20', 7, 3),
(14, 'ถอนอนุมัติ', 'วัตถุดิบไม่ตรงกับชื่อเมนูอาหาร', '2025-02-19 08:10:41', 10, 3),
(16, 'รออนุมัติ', '', '2025-02-23 16:10:57', 21, 1),
(18, 'รออนุมัติ', '', '2025-02-23 16:35:16', 5, 1),
(20, 'ยกเลิกการขออนุมัติ', '', '2025-02-23 16:41:55', 5, 1),
(21, 'รออนุมัติ', '', '2025-02-23 16:43:42', 5, 1),
(26, 'ยกเลิกการขออนุมัติ', '', '2025-02-24 02:51:14', 21, 1),
(27, 'รออนุมัติ', '', '2025-02-24 02:51:42', 21, 1),
(30, 'อนุมัติ', '', '2025-02-27 07:21:18', 21, 3),
(31, 'ถอนอนุมัติ', '', '2025-02-27 07:21:25', 21, 3),
(32, 'ไม่อนุมัติ', '', '2025-02-27 07:21:40', 5, 3),
(39, 'ถอนอนุมัติ', '', '2025-02-27 11:59:31', 1, 3),
(40, 'รออนุมัติ', '', '2025-02-27 12:00:57', 21, 1),
(42, 'อนุมัติ', '', '2025-02-27 12:03:30', 21, 3),
(49, 'รออนุมัติ', '', '2025-03-01 00:40:54', 9, 1);

-- --------------------------------------------------------

--
-- Table structure for table `recipe`
--

CREATE TABLE `recipe` (
  `recipe_id` int(11) NOT NULL,
  `name` varchar(200) DEFAULT NULL,
  `description` varchar(800) DEFAULT NULL,
  `is_global` tinyint(1) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `owned` int(11) DEFAULT NULL,
  `image_name` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `recipe`
--

INSERT INTO `recipe` (`recipe_id`, `name`, `description`, `is_global`, `created_at`, `owned`, `image_name`) VALUES
(1, 'ไก่ผัดขิง', 'STEP 1 : โขลกกระเทียม และซอยขิง\r\nปอกเปลือก และซอยขิง เตรียมไว้\r\nโขลกกระเทียมให้ละเอียด \r\nSTEP 2 : ผัดไก่ผัดขิง\r\nตั้งกระทะ ใส่น้ำมัน นำกระเทียมสับ และขิงลงไปผัดให้หอม ตามด้วยไก่ ผัดให้สุก\r\nใส่หอมใหญ่ และเห็ดหูหนู \r\nSTEP 3 : ปรุงรส พร้อมจัดเสิร์ฟ\r\nปรุงรสด้วยเต้าเจี้ยว ซีอิ๊วขาว น้ำตาล ผัดให้เข้ากัน ตามด้วยต้นหอม พริกชี้ฟ้าแดงคลุกเคล้าให้เข้ากัน แล้วยกออกจากเตา\r\nตักใส่จาน พร้อมจัดเสิร์ฟ ', 1, '2025-02-27 06:16:03', 1, 'kai_pad_khing.jpg'),
(2, 'ต้มยำกุ้ง', 'ตั้งน้ำสต๊อกกุ้งบนไฟกลางจนเดือด\r\nใส่ตะไคร้และรากผักชีที่บุบพอแหลกลงไป และต้มต่อ\r\nเติมเห็ดฟาง กุ้งแม่น้ำ ข่า ใบมะกรูด ปรุงรสด้วยน้ำปลา น้ำตาล น้ำพริกเผา จากนั้นรอให้เดือดเล็กน้อย\r\nปิดไฟแล้วใส่พริกขี้หนูบุบ น้ำมะนาว จากนั้นนำรากผักชีออก แล้วจึงตักใส่ถ้วยเสิร์ฟ\r\nตกแต่งด้วยใบผักชี', 0, '2025-02-27 06:16:08', 2, 'tom_yum_kung.jpg'),
(3, 'ตำลาว', 'ใส่พริกกับกระเทียมลงในครกตำพอหยาบ จากนั้นฝานมะเขือเทศ มะกอก ตามลงตำให้พอเข้ากัน ปรุงรสด้วยน้ำปลาร้า น้ำปลา น้ำตาลทราย ผงชูรส และมะนาว\r\nจากนั้นใส่เส้นมะละกอสับ ตำเคล้าให้เครื่องปรุงทั้งหมดเข้ากันดี ชิมรสชาติและปรุงเพิ่มได้ตามใจชอบ ตักใส่จานโรยด้วยเมล็ดกระถิน เสิร์ฟคู่กับแคบหมู และผักบุ้ง', 1, '2025-02-27 06:16:14', 1, 'som_tum.jpg'),
(4, 'ผัดไทย', 'STEP 1 : ทำซอสผัดไทย\r\nเคี่ยวน้ำผัดไทย โดยการนำน้ำตาลมะพร้าว น้ำปลา และมะขามเปียกตั้งไฟเคี่ยวให้ละลายเข้ากัน แล้วพักไว้ \r\nSTEP 2 : ผัดเครื่อง\r\nตั้งกระทะใส่น้ำมัน ใส่มันกุ้ง หอมแดง ไชโป๊ และเต้าหู้ผัดให้สุกหอม จากนั้นใส่กุ้งลงไปผัด เมื่อกุ้งสุกดีใส่เส้นผัดไทยลงไป ผัดให้เส้นสุกนุ่ม แล้วใส่ซอสลงไปผัดให้เข้ากัน \r\nSTEP 3 : คลุกกับไข่และจัดเสิร์ฟ\r\nหลังจากผัดเส้นเข้ากับน้ำซอสดีแล้ว จากนั้นใส่ถั่วงอก ใบกุ้ยช่าย ตอกไข่เป็ดตามลงไป รอจนไข่เป็ดเริ่มสุก จึงผัดให้ทุกอย่างเข้ากัน\r\nตักขึ้นจัดเสิร์ฟ พร้อมเครื่องสำหรับทานเคียง ', 1, '2025-02-27 06:16:19', 3, 'pad_thai.jpg'),
(5, 'ข้าวผัดไข่', 'STEP 1 : ผัดข้าว\r\nเทน้ำมันลงในกระทะ วนให้น้ำมันทั่วกระทะแล้วเทน้ำมันออก \r\nนำข้าวสวยมาผัดให้ข้าวร้อนและร่วน  \r\nSTEP 2 : ผัดไข่\r\nตอกไข่ลงแล้วผัดให้ไข่เคลือบเม็ดข้าวให้ทั่ว\r\nผัดให้ไข่สุก แล้วข้าวสีเหลืองไข่สวยงาม \r\nSTEP 3 : ปรุงรสข้าวผัดไข่\r\nปรุงรสด้วยเกลือ และพริกไทย ใส่ต้นหอมซอย เพื่อเพิ่มความสวยงาม ', 0, '2025-02-27 06:16:24', 1, 'khao_pad.jpg'),
(6, 'แกงเขียวหวาน', 'Step 1 : ผัดเครื่องแกงและเตรียมเนื้อไก่\r\nตั้งกระทะ ใส่ อัมพวา กะทิ 100% ประมาณ 200 มิลลิลิตรลงไป ตามด้วยพริกแกงเขียวหวาน ผัดให้พริกแกงหอมและกะทิแตกมัน\r\nระหว่างรอกะทิแตกมัน หั่นเนื้อสะโพกไก่ให้เป็นชิ้นขนาดพอดีคำเตรียมไว้ \r\nStep 2 : ใส่เนื้อไก่ และปรุงรส\r\nเมื่อ อัมพวา กะทิ 100% แตกมันดี ใส่เนื้อไก่ลงผัดให้สุก ปรุงรสด้วยน้ำปลาและน้ำตาลปี๊บ\r\nชิมรสตามชอบ แล้วเท อัมพวา กะทิ 100% ที่เหลือลงไป ต้มให้เดือด\r\nStep 3 : ใส่เครื่องต่าง ๆ และจัดเสิร์ฟ\r\nใส่ใบมะกรูด มะเขือพวง และมะเขือเปราะลงในหม้อ ต้มอีกครั้งให้มะเขือสุก\r\nใส่พริกชี้ฟ้าแดงเขียวและใบโหระพาลงไป เท่านี้ก็พร้อมจัดเสิร์ฟแล้ว', 0, '2025-02-27 06:16:29', 2, 'gaeng_kiew_wan.jpg'),
(7, 'ลาบหมู', 'STEP 1 : รวนหมูสับ\r\nใส่น้ำเปล่าลงในหม้อ แล้วใส่หมูสับลงไปรวนให้สุก\r\nTIP : การเติมน้ำลงในเนื้อหมูจะช่วยให้เนื้อหมูฉ่ำไม่แข็งกระด้าง และควรใช้ทัพพีขยี้หมูให้แตกออกจากกัน\r\nSTEP 2 : ปรุงรสลาบหมู\r\nตักหมูที่รวนแล้วใส่ในชามผสม\r\nใส่เครื่องปรุง พริกป่น น้ำปลา ข้าวคั่ว และน้ำตาล คลุกเค้าให้เข้ากัน\r\nจากนั้นเติมมะนาว ผักชีฝรั่ง หอมแดงซอย ต้มหอม ผักชีฝรั่ง และใบสะระแหน่ จากนั้นคลุกเคล้าให้เข้ากัน\r\nSTEP 3 : จัดเสิร์ฟ\r\nตัก “ลาบหมู” ลงใส่จานที่ต้องการจัดเสิร์ฟ ตกแต่งด้วยพริกแห้งทอด และใบสะระแหน่ กินคู่กับผักเคียง', 0, '2025-02-27 06:16:34', 1, 'lab_moo.jpg'),
(8, 'น้ำพริกปลาทู', '1.นำปลาทูไปทอดให้สุก ทิ้งไว้จนเย็น แล้วแกะเอาแต่เนื้อ\r\n2.เอาพริกกระเทียมหอมกระเทียมไปย่างไฟ ถ้าไม่มีเตาถ่าน ให้ตั้งกระทะให้ร้อนไฟกลาง แล้วคั่วบนกระทะ จนหอม และแกะเปลือกตรงที่ไหม้ออก นำไปตำรวมกันใส่เกลือเล็กน้อย\r\n3.นำปลาทูที่แกะมาจำรวมลงไป\r\n4.โขกให้เข้ากันแล้วปรุงรสด้วย น้ำตาลปีบ น้ำปลา มะนาว\r\n5.เอาผักกระหล่ำปลีไปลวกน้ำ แตงกวามาจัดเตรียมพร้อมทาน ', 0, '2025-02-27 06:16:39', 3, 'nam_prik_pla_too.jpg'),
(9, 'ปีกไก่ทอดน้ำปลา', 'หมักไก่ทอดน้ำปลา ด้วยซีอิ๊วขาว และน้ำปลาแท้ ทิ้งไว้ 2 ชั่วโมง พอจะนำออกมาทอดให้ใส่แป้งทอดกรอบ ผสมกับน้ำเย็นคลุก ๆ ให้เข้ากัน ตั้งน้ำมันให้เดือด ปริมาณน้ำมันต้องเทให้ท่วมเนื้อไก่ ทอดด้วยไฟกลางถึงแรง จนไก่ทอดน้ำปลาสุก ตักขึ้นให้สะเด็ดน้ำมัน จัดเสิร์ฟ ', 0, '2025-02-27 06:16:50', 1, 'kai_tod.jpg'),
(10, 'ผัดผักรวม', '1.นำผักต่างๆมาล้างให้สะอาด หั่นให้เรียบร้อย ตั้งกะทะไฟปานกลาง ใส่น้ำมันพืช ตามด้วยกระเทียมสับพอหอม และใส่หมูหั่นลงผัด\r\n2.เมื่อหมูสุก ใส่ผักรวม ที่หั่นแล้วลงไป ปรุงรสด้วย ซอสหอยนางรม ซีอิ๊วขาว น้ำตาลทราย\r\n3.ผัดให้ผักเริ่มสุก และ เติมน้ำเปล่าลงไป เป็นอันเสร็จ ', 0, '2025-02-27 06:16:57', 2, 'pad_pak_ruam.jpg'),
(11, 'ไข่เจียวผักชีฝรั่ง', 'ตอกไข่ใส่ชาม ตีให้เข้ากัน\r\nใส่ผักชีฝรั่งซอยและน้ำปลาลงไป คนให้เข้ากัน\r\nตั้งกระทะ ใส่น้ำมันพืชพอร้อน เทไข่ลงไปเจียว\r\nเจียวจนไข่สุกเหลืองทั้งสองด้าน ตักขึ้นพักให้สะเด็ดน้ำมัน\r\nหั่นเป็นชิ้น จัดเสิร์ฟ', 1, '2025-02-27 06:17:07', 3, 'ไข่เจียวผักชีฝรั่ง.jpg'),
(12, 'ยำตับหวาน', 'นำตับหมูไปลวกให้สุกพอดี แล้วหั่นเป็นชิ้นพอคำ\r\nทำน้ำยำโดยผสมน้ำปลา น้ำมะนาว น้ำตาล พริกขี้หนูซอย ให้เข้ากัน\r\nนำตับหมู หอมแดงซอย ผักชีฝรั่งซอย คลุกเคล้ากับน้ำยำ', 1, '2025-02-27 06:17:12', 3, 'ยำตับหวาน.jpg'),
(21, 'ข้าวมันไก่', 'STEP 1 : ต้มไก่ + น้ำซุปฟัก\r\nต้มน้ำซุปต้มไก่ โดยใส่ รากผักชี กระเทียม พริกไทย ขิง น้ำตาลกรวด ซีอิ๊วขาว เกลือ เคี่ยวประมาณ 15 นาที นำไก่ลงไปต้มต่อจนไก่สุก ใช้เวลาประมาณ 30 นาที\r\nนำไก่ที่สุกแล้วไปน็อกในน้ำผสมน้ำแข็ง จนไก่เย็น ใช้เวลาประมาณ 5 – 10 นาที แล้วนำไก่ขึ้นพักให้สะเด็ดน้ำ ทาด้วยน้ำมันพืชบาง ๆ ให้ทั่วชิ้นไก่ พักไว้\r\nน้ำซุปที่ต้มไก่ให้ช้อนมันออกจากน้ำซุป เอาออกจนน้ำซุปใส ใส่ฟักที่หั่นแล้วลงไปต้ม ปรุงรสด้วยซีอิ๊ว และเกลือ ต้มจนฟักสุก\r\nTIPS : การต้มไก่ควรใช้ไฟค่อนข้างอ่อน ต้มไปเรื่อย ๆ จะได้น้ำซุปใสเนื้อไก่สวยชวนกินเลยค่า\r\nSTEP 2 : ทำข้าวมันไก่\r\n\r\nหุงข้าวมันไก่ โดยเจียวกระเทียมกับขิงแก่บุบจนหอม ใส่ข้าวสารดิบลงไป ผัดพอเข้ากัน ปรุงรสด้วยเกลือ น้ำมันไก่ที่ช้อนไว้ ผัดอีกรอบแล้วเทใส่หม้อหุงข้าว ใส่น้ำซุปต้มไก่ลงไป หุงจนข้าวสุก ', 0, '2025-02-27 07:21:25', 1, 'ข้าวมันไก่.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `recipe_ingredient`
--

CREATE TABLE `recipe_ingredient` (
  `recipe_id` int(11) DEFAULT NULL,
  `ingredients_id` int(11) DEFAULT NULL,
  `quantity` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `recipe_ingredient`
--

INSERT INTO `recipe_ingredient` (`recipe_id`, `ingredients_id`, `quantity`) VALUES
(1, 49, 300),
(1, 22, 2),
(1, 3, 1),
(1, 37, 2),
(1, 32, 2),
(2, 1, 300),
(2, 2, 3),
(2, 3, 2),
(2, 4, 100),
(2, 5, 2),
(2, 6, 5),
(2, 7, 2),
(2, 8, 5),
(2, 9, 2),
(3, 10, 1),
(3, 40, 5),
(3, 11, 2),
(3, 12, 3),
(3, 13, 2),
(3, 14, 1),
(3, 15, 1),
(3, 16, 100),
(3, 17, 1),
(4, 18, 200),
(4, 19, 100),
(4, 20, 2),
(4, 21, 1),
(4, 22, 2),
(4, 23, 50),
(4, 24, 2),
(4, 1, 100),
(4, 25, 100),
(4, 26, 50),
(4, 27, 2),
(5, 52, 200),
(5, 27, 2),
(5, 3, 1),
(5, 40, 1),
(5, 37, 1),
(6, 28, 500),
(6, 29, 2),
(6, 49, 200),
(6, 6, 5),
(6, 30, 100),
(6, 31, 3),
(6, 32, 2),
(6, 33, 50),
(7, 34, 200),
(7, 35, 1),
(7, 36, 2),
(7, 22, 2),
(7, 37, 2),
(7, 38, 20),
(8, 39, 2),
(8, 40, 5),
(8, 22, 3),
(8, 41, 50),
(8, 42, 1),
(8, 43, 2),
(9, 44, 500),
(9, 45, 100),
(10, 46, 300),
(10, 47, 100),
(10, 48, 2),
(11, 27, 2),
(11, 9, 2),
(11, 6, 1),
(12, 34, 300),
(12, 22, 2),
(12, 9, 2),
(12, 6, 1),
(12, 40, 3),
(12, 41, 1),
(21, 49, 500),
(21, 52, 200),
(21, 3, 3),
(21, 37, 2),
(21, 40, 5),
(21, 5, 2),
(21, 50, 50),
(21, 6, 1),
(21, 51, 200);

-- --------------------------------------------------------

--
-- Table structure for table `user_ingredient`
--

CREATE TABLE `user_ingredient` (
  `quantity` int(11) DEFAULT NULL,
  `ingredients_id` int(11) DEFAULT NULL,
  `acc_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_ingredient`
--

INSERT INTO `user_ingredient` (`quantity`, `ingredients_id`, `acc_id`) VALUES
(100, 45, 1),
(100, 30, 1),
(200, 49, 1),
(200, 51, 1),
(200, 52, 1),
(300, 46, 1),
(50, 33, 1),
(50, 50, 1),
(500, 44, 1),
(500, 49, 1),
(500, 28, 1),
(5, 40, 1),
(5, 6, 1),
(3, 31, 1),
(3, 3, 1),
(2, 29, 1),
(2, 32, 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `account`
--
ALTER TABLE `account`
  ADD PRIMARY KEY (`acc_id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `ingredients`
--
ALTER TABLE `ingredients`
  ADD PRIMARY KEY (`ingredients_id`),
  ADD KEY `ing_alias_id` (`ingredients_id`),
  ADD KEY `acc_id` (`acc_id`),
  ADD KEY `ingredients_ibfk_1` (`ing_alias_id`);

--
-- Indexes for table `menu_approval`
--
ALTER TABLE `menu_approval`
  ADD PRIMARY KEY (`approval_id`),
  ADD KEY `recipe_id` (`recipe_id`),
  ADD KEY `acc_id` (`acc_id`);

--
-- Indexes for table `recipe`
--
ALTER TABLE `recipe`
  ADD PRIMARY KEY (`recipe_id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD KEY `owned` (`owned`);

--
-- Indexes for table `recipe_ingredient`
--
ALTER TABLE `recipe_ingredient`
  ADD UNIQUE KEY `ingredients_id` (`ingredients_id`,`recipe_id`),
  ADD KEY `recipe_id` (`recipe_id`);

--
-- Indexes for table `user_ingredient`
--
ALTER TABLE `user_ingredient`
  ADD KEY `ingredients_id` (`ingredients_id`),
  ADD KEY `acc_id` (`acc_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `account`
--
ALTER TABLE `account`
  MODIFY `acc_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `ingredients`
--
ALTER TABLE `ingredients`
  MODIFY `ingredients_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=53;

--
-- AUTO_INCREMENT for table `menu_approval`
--
ALTER TABLE `menu_approval`
  MODIFY `approval_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=50;

--
-- AUTO_INCREMENT for table `recipe`
--
ALTER TABLE `recipe`
  MODIFY `recipe_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `ingredients`
--
ALTER TABLE `ingredients`
  ADD CONSTRAINT `ingredients_ibfk_1` FOREIGN KEY (`acc_id`) REFERENCES `account` (`acc_id`);

--
-- Constraints for table `menu_approval`
--
ALTER TABLE `menu_approval`
  ADD CONSTRAINT `menu_approval_ibfk_1` FOREIGN KEY (`recipe_id`) REFERENCES `recipe` (`recipe_id`),
  ADD CONSTRAINT `menu_approval_ibfk_2` FOREIGN KEY (`acc_id`) REFERENCES `account` (`acc_id`);

--
-- Constraints for table `recipe`
--
ALTER TABLE `recipe`
  ADD CONSTRAINT `recipe_ibfk_1` FOREIGN KEY (`owned`) REFERENCES `account` (`acc_id`);

--
-- Constraints for table `recipe_ingredient`
--
ALTER TABLE `recipe_ingredient`
  ADD CONSTRAINT `recipe_ingredient_ibfk_1` FOREIGN KEY (`ingredients_id`) REFERENCES `ingredients` (`ingredients_id`),
  ADD CONSTRAINT `recipe_ingredient_ibfk_2` FOREIGN KEY (`recipe_id`) REFERENCES `recipe` (`recipe_id`);

--
-- Constraints for table `user_ingredient`
--
ALTER TABLE `user_ingredient`
  ADD CONSTRAINT `user_ingredient_ibfk_1` FOREIGN KEY (`ingredients_id`) REFERENCES `ingredients` (`ingredients_id`),
  ADD CONSTRAINT `user_ingredient_ibfk_2` FOREIGN KEY (`acc_id`) REFERENCES `account` (`acc_id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
