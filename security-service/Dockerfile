# שלב 1: בניית הפרויקט
FROM maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /app
# העתקת קובץ ה-pom והקוד
COPY pom.xml .
COPY src ./src
# הרצת הבנייה ויצירת קובץ ה-JAR (ללא הרצת בדיקות לצורך מהירות)
RUN mvn clean package -DskipTests

# שלב 2: הרצת האפליקציה
FROM eclipse-temurin:17-jre
WORKDIR /app
# כופים UTF-8 כברירת מחדל (אחרת תווים בעברית מתקלקלים בקריאת/כתיבת body)
ENV LANG=C.UTF-8
ENV LC_ALL=C.UTF-8
ENV JAVA_TOOL_OPTIONS=-Dfile.encoding=UTF-8
# העתקת ה-JAR שנוצר מהשלב הקודם
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8081
# הרצת האפליקציה
ENTRYPOINT ["java", "-jar", "app.jar"]