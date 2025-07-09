import { useState } from 'react';
import { motion } from 'framer-motion';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { useToast } from '../ui/sonner';
import { useAuth } from '../../hooks/useAuth';
import { Client, Storage } from 'appwrite';
import { config } from '../../config/env';

// Initialize Appwrite client
const appwriteClient = new Client()
  .setEndpoint(config.appwriteEndpoint)
  .setProject(config.appwriteProjectId);
const storage = new Storage(appwriteClient);

// PDF Document Component
const ResumeDocument = ({ data }) => {
  const styles = StyleSheet.create({
    page: { padding: 30, fontSize: 12 },
    section: { marginBottom: 10 },
    heading: { fontSize: 16, marginBottom: 10, fontWeight: 'bold' },
    text: { marginBottom: 5 },
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.heading}>Resume</Text>
          <Text style={styles.text}>Name: {data.name}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>Skills</Text>
          <Text style={styles.text}>{data.skills}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>Experience</Text>
          <Text style={styles.text}>{data.experience}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.heading}>Education</Text>
          <Text style={styles.text}>{data.education}</Text>
        </View>
      </Page>
    </Document>
  );
};

// Resume builder form with PDF download and Appwrite upload
function ResumeBuilder() {
  const { user, loading: authLoading } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    skills: '',
    experience: '',
    education: '',
  });
  const [isReady, setIsReady] = useState(false);
  const { toast } = useToast();

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle form submission and Appwrite upload
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.skills || !formData.experience || !formData.education) {
      toast({
        title: 'Error',
        description: 'Please fill all fields.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Generate PDF blob
      const pdfBlob = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        const blob = new Blob([<ResumeDocument data={formData} />], { type: 'application/pdf' });
        reader.readAsDataURL(blob);
      });

      // Upload to Appwrite
      const file = new File([pdfBlob], `${user.id}_resume.pdf`, { type: 'application/pdf' });
      await storage.createFile(config.appwriteBucketId, 'unique()', file);

      setIsReady(true);
      toast({
        title: 'Success',
        description: 'Resume saved and ready for download.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to save resume.',
        variant: 'destructive',
      });
    }
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user || user.role !== 'jobseeker') {
    return <div className="min-h-screen flex items-center justify-center">Unauthorized</div>;
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto"
      >
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-primary">Resume Builder</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Full Name</label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Skills</label>
                <Input
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="Enter your skills (comma-separated)"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Experience</label>
                <Input
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  placeholder="Enter your work experience"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Education</label>
                <Input
                  name="education"
                  value={formData.education}
                  onChange={handleChange}
                  placeholder="Enter your education"
                />
              </div>
              <div className="flex gap-4">
                <Button type="submit">Save Resume</Button>
                {isReady && (
                  <PDFDownloadLink
                    document={<ResumeDocument data={formData} />}
                    fileName="resume.pdf"
                  >
                    {({ loading }) => (
                      <Button disabled={loading}>
                        {loading ? 'Generating PDF...' : 'Download PDF'}
                      </Button>
                    )}
                  </PDFDownloadLink>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

export default ResumeBuilder;