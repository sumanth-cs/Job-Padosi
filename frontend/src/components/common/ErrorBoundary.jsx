import { Component } from 'react';
import { Button } from '../ui/button';
import { useNavigate } from 'react-router-dom';

// Error boundary component to catch and handle errors
class ErrorBoundary extends Component {
  state = { hasError: false, error: null, errorInfo: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-primary mb-4">Something Went Wrong</h1>
            <p className="text-gray-600 mb-6">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            {import.meta.env.DEV && this.state.errorInfo && (
              <details className="text-left text-sm text-gray-500 mb-4">
                <summary>Debug Info</summary>
                <pre>{this.state.errorInfo.componentStack}</pre>
              </details>
            )}
            <Button onClick={() => window.location.reload()}>Refresh Page</Button>
            <Button variant="link" className="ml-4" onClick={() => window.location.href = '/'}>
              Go to Home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;