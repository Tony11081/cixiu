#!/bin/bash

# StitchFlow Development Setup Script

set -e

echo "🎯 Setting up StitchFlow Development Environment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    
    # Generate secure passwords
    POSTGRES_PASSWORD=$(openssl rand -base64 32)
    REDIS_PASSWORD=$(openssl rand -base64 32)
    NEXTAUTH_SECRET=$(openssl rand -base64 32)
    MINIO_ACCESS_KEY=$(openssl rand -hex 16)
    MINIO_SECRET_KEY=$(openssl rand -base64 32)
    GRAFANA_PASSWORD=$(openssl rand -base64 16)
    
    # Update .env with generated passwords
    sed -i "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$POSTGRES_PASSWORD/" .env
    sed -i "s/NEXTAUTH_SECRET=.*/NEXTAUTH_SECRET=$NEXTAUTH_SECRET/" .env
    sed -i "s/MINIO_ACCESS_KEY=.*/MINIO_ACCESS_KEY=$MINIO_ACCESS_KEY/" .env
    sed -i "s/MINIO_SECRET_KEY=.*/MINIO_SECRET_KEY=$MINIO_SECRET_KEY/" .env
    sed -i "s/GRAFANA_PASSWORD=.*/GRAFANA_PASSWORD=$GRAFANA_PASSWORD/" .env
    
    echo "✅ .env file created with secure random passwords"
else
    echo "✅ .env file already exists"
fi

# Create monitoring directories if they don't exist
mkdir -p monitoring/grafana/dashboards
mkdir -p monitoring/grafana/provisioning/dashboards
mkdir -p monitoring/grafana/provisioning/datasources

# Create Grafana datasource configuration
cat > monitoring/grafana/provisioning/datasources/prometheus.yml << EOF
apiVersion: 1

datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
    editable: true
EOF

# Create Grafana dashboard provisioning
cat > monitoring/grafana/provisioning/dashboards/dashboards.yml << EOF
apiVersion: 1

providers:
  - name: 'default'
    orgId: 1
    folder: ''
    folderTitle: 'StitchFlow Dashboards'
    type: file
    disableDeletion: false
    updateIntervalSeconds: 30
    allowUiUpdates: true
    options:
      path: /var/lib/grafana/dashboards
EOF

# Install Node.js dependencies for web API
echo "📦 Installing Node.js dependencies for web API..."
npm install

# Install dependencies for worker service
echo "📦 Installing Node.js dependencies for worker service..."
cd services/worker
npm install
cd ../..

# Build Docker images
echo "🐳 Building Docker images..."
docker-compose build

# Start infrastructure services first
echo "🚀 Starting infrastructure services..."
docker-compose up -d postgres redis minio

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
timeout=60
while ! docker-compose exec -T postgres pg_isready -U stitchflow -d stitchflow > /dev/null 2>&1; do
    sleep 2
    timeout=$((timeout - 2))
    if [ $timeout -le 0 ]; then
        echo "❌ PostgreSQL failed to start within 60 seconds"
        exit 1
    fi
done

# Initialize database
echo "🗄️ Initializing database..."
docker-compose exec -T postgres psql -U stitchflow -d stitchflow -f /docker-entrypoint-initdb.d/init-db.sql || true

# Start all services
echo "🚀 Starting all services..."
docker-compose up -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service health
services=("postgres" "redis" "minio" "py-processor" "worker" "web-api" "prometheus" "grafana")
for service in "${services[@]}"; do
    if docker-compose ps $service | grep -q "healthy\|Up"; then
        echo "✅ $service is running"
    else
        echo "⚠️ $service may have issues"
    fi
done

echo ""
echo "🎉 StitchFlow Development Environment is ready!"
echo ""
echo "🌐 Services URLs:"
echo "   • Web Application: http://localhost:3000"
echo "   • Python Processor API: http://localhost:8001"
echo "   • MinIO Console: http://localhost:9001"
echo "   • Prometheus: http://localhost:9090"
echo "   • Grafana: http://localhost:3001"
echo ""
echo "📊 Default credentials:"
echo "   • MinIO: Check .env file for MINIO_ACCESS_KEY and MINIO_SECRET_KEY"
echo "   • Grafana: admin / (check .env file for GRAFANA_PASSWORD)"
echo ""
echo "🛠️ Useful commands:"
echo "   • View logs: docker-compose logs -f [service-name]"
echo "   • Stop services: docker-compose down"
echo "   • Restart services: docker-compose restart"
echo "   • Build and restart: docker-compose up --build -d"
echo ""
echo "📖 Next steps:"
echo "   1. Configure your API keys in .env file (OPENAI_API_KEY, ANTHROPIC_API_KEY)"
echo "   2. Visit http://localhost:3000 to start using StitchFlow"
echo "   3. Check service health at http://localhost:3000/api/health"