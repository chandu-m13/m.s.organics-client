import * as Yup from 'yup'
import { ErrorMessage, Form, Field, Formik } from 'formik'
import { Label } from '@radix-ui/react-label';
import { Button } from '../../../components/ui/button';
import { Upload, Video, FileText, Link } from 'lucide-react';
import VideoPlayer from '../../../components/media/VideoPlayer';

export default function () {

    interface videoUplaodForm {
        title: string;
        description: string;
        url: string;
    }
    const videoUploadSchema = Yup.object({
        title: Yup.string().
            required('Title for the Video is required').
            min(5, 'Title must be of 5 characters').
            max(200, 'Tile can have maximum of 200 characters'),
        description: Yup.string().
            required('Description for the Video is required').
            min(5, 'Description must be of 10 characters').
            max(200, 'Description can have maximum of 200 characters'),
        url: Yup.string().required().url('Please paste a valid URL')
    })

    const videoUploadData: videoUplaodForm = {
        title: '',
        description: '',
        url: ''
    }

    const handleSubmit = (values: videoUplaodForm) => {
        console.log(values)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-green-100 to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 sm:p-6 lg:p-8">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="mb-8 text-center sm:text-left">
                    <div className="flex items-center justify-center sm:justify-start gap-3 mb-4">
                        <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-xl">
                            <Upload className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent dark:from-green-400 dark:to-green-500">
                                Upload New Video
                            </h1>
                            <p className="text-green-600 dark:text-green-400 text-sm sm:text-base mt-1">
                                Add a new video to your collection
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form Card */}
                <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-green-200/50 dark:border-gray-700/50 p-6 sm:p-8">
                    <Formik
                        initialValues={videoUploadData}
                        onSubmit={handleSubmit}
                        validationSchema={videoUploadSchema}
                    >
                        {({ values, }) => (
                            <Form className="space-y-6">
                                {/* Title Field */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Video className="w-5 h-5 text-green-600 dark:text-green-400" />
                                        <Label htmlFor="title" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            Video Title
                                        </Label>
                                    </div>
                                    <Field
                                        id="title"
                                        name="title"
                                        type="text"
                                        placeholder="Enter video title (e.g., OWN-XXX-XXXX)"
                                        className="w-full px-4 py-3 border border-green-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                    />
                                    <ErrorMessage
                                        name="title"
                                        component="div"
                                        className="text-red-500 text-sm font-medium bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800"
                                    />
                                </div>

                                {/* Description Field */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
                                        <Label htmlFor="description" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            Description
                                        </Label>
                                    </div>
                                    <Field
                                        id="description"
                                        name="description"
                                        as="textarea"
                                        rows={4}
                                        placeholder="Enter video description..."
                                        className="w-full px-4 py-3 border border-green-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 resize-none"
                                    />
                                    <ErrorMessage
                                        name="description"
                                        component="div"
                                        className="text-red-500 text-sm font-medium bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800"
                                    />
                                </div>

                                {/* URL Field */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Link className="w-5 h-5 text-green-600 dark:text-green-400" />
                                        <Label htmlFor="url" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            Video URL
                                        </Label>
                                    </div>
                                    <Field
                                        id="url"
                                        name="url"
                                        type="url"
                                        placeholder="https://example.com/video.mp4"
                                        className="w-full px-4 py-3 border border-green-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                    />
                                    <ErrorMessage
                                        name="url"
                                        component="div"
                                        className="text-red-500 text-sm font-medium bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800"
                                    />
                                </div>

                                {/* Live Preview */}
                                {values.url && values.url.trim().length > 0 && (
                                    <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                                        <div className="flex items-center gap-2 mb-3">
                                            <div className="p-1.5 bg-green-100 dark:bg-green-800 rounded-lg">
                                                <Video className="w-4 h-4 text-green-600 dark:text-green-400" />
                                            </div>
                                            <h3 className="text-lg font-semibold text-green-800 dark:text-green-300">
                                                Video Preview
                                            </h3>
                                        </div>
                                        <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-sm">
                                            <VideoPlayer url={values.url} />
                                        </div>
                                        <div className="mt-3 text-xs text-green-700 dark:text-green-400">
                                            URL: {values.url}
                                        </div>
                                    </div>
                                )}

                                {/* Submit Button */}
                                <div className="pt-4">
                                    <Button
                                        type="submit"
                                        className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] focus:ring-4 focus:ring-green-500/20"
                                    >
                                        <Upload className="w-5 h-5 mr-2" />
                                        Upload Video
                                    </Button>
                                </div>
                            </Form>
                        )}
                    </Formik>
                </div>

                {/* Info Card */}
                <div className="mt-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-green-100 dark:bg-green-800 rounded-lg">
                            <FileText className="w-4 h-4 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-green-800 dark:text-green-300 text-sm">Upload Guidelines</h3>
                            <ul className="mt-2 text-xs text-green-700 dark:text-green-400 space-y-1">
                                <li>• Title must be between 5-200 characters</li>
                                <li>• Description must be between 5-200 characters</li>
                                <li>• URL must be a valid video link</li>
                                <li>• Supported formats: MP4, WebM, MOV</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}