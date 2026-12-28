-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: vacations
-- ------------------------------------------------------
-- Server version	8.4.13

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `vacations`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `vacations` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `vacations`;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `userId` int NOT NULL,
  `vacationId` int NOT NULL,
  PRIMARY KEY (`userId`,`vacationId`),
  KEY `fk_likes_vacation` (`vacationId`),
  CONSTRAINT `fk_likes_user` FOREIGN KEY (`userId`) REFERENCES `users` (`userId`) ON DELETE CASCADE,
  CONSTRAINT `fk_likes_vacation` FOREIGN KEY (`vacationId`) REFERENCES `vacations` (`vacationId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES (2,1),(2,2),(3,2),(3,3),(2,4),(3,4),(3,5),(2,8),(3,10);
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `userId` int NOT NULL AUTO_INCREMENT,
  `firstName` varchar(50) NOT NULL,
  `lastName` varchar(50) NOT NULL,
  `email` varchar(120) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  PRIMARY KEY (`userId`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Admin','User','admin@vacations.com','$2b$10$4.R/cYLeDc9ThtpNZ2oMaOUqLYMfVV99cq57NCmClGFULx9Xp9t2O','admin'),(2,'Dana','Levi','user@vacations.com','$2b$10$4kENWRF7IiJHtv2wZ53.5.NwJQZsiteYllgJnpEoPBQGdZeaRmMMi','user'),(3,'Noam','Cohen','noam@vacations.com','$2b$10$4kENWRF7IiJHtv2wZ53.5.NwJQZsiteYllgJnpEoPBQGdZeaRmMMi','user');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vacations`
--

DROP TABLE IF EXISTS `vacations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vacations` (
  `vacationId` int NOT NULL AUTO_INCREMENT,
  `destination` varchar(120) NOT NULL,
  `description` text NOT NULL,
  `startDate` date NOT NULL,
  `endDate` date NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `imageFileName` varchar(255) NOT NULL,
  PRIMARY KEY (`vacationId`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vacations`
--

LOCK TABLES `vacations` WRITE;
/*!40000 ALTER TABLE `vacations` DISABLE KEYS */;
INSERT INTO `vacations` VALUES (1,'Rome, Italy','Walk the Colosseum, Vatican museums, and Trastevere streets on a classic Italian city break.','2026-11-02','2026-11-09',1890.00,'rome.jpg'),(2,'Paris, France','See the Louvre, Seine evening cruise, and neighborhood cafes during a winter stay in Paris.','2026-12-10','2026-12-24',2450.00,'paris.jpg'),(3,'Santorini, Greece','Cliffside villages, caldera sunsets, and Aegean swimming around Oia and Fira.','2026-12-14','2026-12-21',2780.00,'santorini.jpg'),(4,'London, England','Museums, West End shows, and day trips from a central London holiday.','2026-12-20','2026-12-28',2320.00,'london.jpg'),(5,'Barcelona, Spain','Gaudi architecture, Gothic Quarter walks, and Mediterranean beaches.','2027-01-08','2027-01-15',1980.00,'barcelona.jpg'),(6,'Lisbon, Portugal','Tram rides, miradouros, and Atlantic seafood in Portugal\'s hillside capital.','2027-02-04','2027-02-11',1760.00,'lisbon.jpg'),(7,'Amsterdam, Netherlands','Canal cruises, museum days, and cycling routes through the Dutch capital.','2027-03-12','2027-03-18',1840.00,'amsterdam.jpg'),(8,'Prague, Czech Republic','Castle views, Charles Bridge evenings, and old-town squares in Bohemia.','2027-04-03','2027-04-09',1490.00,'prague.jpg'),(9,'Reykjavik, Iceland','Northern lights season, geothermal spas, and South Coast waterfalls.','2027-01-20','2027-01-27',3120.00,'reykjavik.jpg'),(10,'Tokyo, Japan','Shibuya crossings, temple mornings, and day trips toward Mount Fuji.','2027-03-22','2027-03-31',3650.00,'tokyo.jpg'),(11,'New York, USA','Broadway nights, Central Park walks, and skyline views from Manhattan.','2027-05-06','2027-05-13',2890.00,'newyork.jpg'),(12,'Bangkok, Thailand','Street food markets, river temples, and a short island add-on from Bangkok.','2027-02-18','2027-02-27',2140.00,'bangkok.jpg'),(13,'Bali, Indonesia','Rice terraces, temple visits, and beach time between Ubud and the coast.','2027-06-10','2027-06-20',2560.00,'bali.jpg'),(14,'Dubai, UAE','Desert safari, marina evenings, and modern architecture along the Gulf.','2027-04-16','2027-04-22',3010.00,'dubai.jpg');
/*!40000 ALTER TABLE `vacations` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-17 16:06:21
