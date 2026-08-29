import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { handleUnexpectedError } from './unexpectedError';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Application-level React Error Boundary.
 *
 * This boundary catches unexpected errors thrown during React rendering,
 * lifecycle methods, and constructors of descendant components.
 *
 * It intentionally remains independent of:
 * - Redux
 * - TanStack Query
 * - Axios
 * - Navigation
 * - Authentication
 * - Feature-specific UI
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  /**
   * Updates the boundary state so React renders the fallback UI.
   */
  public static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
    };
  }

  /**
   * Handles the unexpected error through the centralized
   * unexpected-error infrastructure.
   */
  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    handleUnexpectedError(error);

    if (__DEV__) {
      console.error('[React Error Boundary]', errorInfo.componentStack);
    }
  }

  /**
   * Resets the boundary so the application can attempt recovery.
   */
  private handleRetry = (): void => {
    this.setState({
      hasError: false,
    });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong.</Text>

          <Text style={styles.message}>An unexpected error occurred. Please try again.</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Try again"
            onPress={this.handleRetry}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },

  message: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
  },

  button: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#000000',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ErrorBoundary;
