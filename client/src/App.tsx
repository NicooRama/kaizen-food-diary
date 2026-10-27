import {ToastContainer} from "react-toastify";
import {SidebarProvider, toastContainerConfig} from "@consus/react-ui";
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {ErrorBoundary} from 'react-error-boundary';
import {Routes} from './routes';
import {DiarioSidebar} from "./core/DiarioSidebar";
import {ErrorPage} from "./shared/components/ErrorPage";
import {DiaryModalsProvider} from "./diary/DiaryModals";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: Infinity,
            refetchOnMount: true,
            refetchOnWindowFocus: false,
        },
    },
})

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <SidebarProvider>
                <ToastContainer {...toastContainerConfig as any} />
                <DiaryModalsProvider>
                    <DiarioSidebar>
                        <ErrorBoundary FallbackComponent={ErrorPage}>
                            <Routes/>
                        </ErrorBoundary>
                    </DiarioSidebar>
                </DiaryModalsProvider>
            </SidebarProvider>
        </QueryClientProvider>
    );
}

export default App;
