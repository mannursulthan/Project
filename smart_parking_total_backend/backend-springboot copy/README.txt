Smart Parking Backend - Full Package
-----------------------------------

This package contains a complete Spring Boot backend for the Smart Parking System.

Folders:
- backend-springboot: Full Spring Boot app with entities, repos, services, controllers, WebSocket config, ML client.

How to run:
1. Configure database settings in src/main/resources/application.properties
2. Build: mvn clean package
3. Run: java -jar target/smart-parking-backend-0.0.1-SNAPSHOT.jar
4. Make sure your ML Python service is running at the URL defined in application.properties (ml.model.service.url)

Notes:
- Repositories and some methods are simple templates; adapt to your needs.
- Add authentication and production-ready settings before deploying.
